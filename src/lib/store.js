import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import { badgeCatalog, createBadgeSummary, normalizeBadges } from "@/lib/badges";

const redisUrl =
  process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL ?? "";
const redisToken =
  process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? "";

const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;
const dataFile = path.join(process.cwd(), "data", "badges.local.json");
const storageKey = "almeidada:badge-state";
const isVercel = process.env.VERCEL === "1";

function getMemorySummary() {
  if (!globalThis.__almeidadaBadgeState) {
    globalThis.__almeidadaBadgeState = createBadgeSummary(badgeCatalog, "memory");
  }

  return globalThis.__almeidadaBadgeState;
}

async function readLocalFile() {
  try {
    const raw = await fs.readFile(dataFile, "utf8");
    const parsed = JSON.parse(raw);
    return createBadgeSummary(parsed.badges ?? parsed, "local-file");
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

async function writeLocalFile(summary) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(summary, null, 2), "utf8");
}

async function getFallbackState() {
  if (isVercel) {
    return getMemorySummary();
  }

  const local = await readLocalFile();
  if (local) {
    return local;
  }

  const seeded = createBadgeSummary(badgeCatalog, "local-file");
  await writeLocalFile(seeded);
  return seeded;
}

async function setFallbackState(summary) {
  if (isVercel) {
    globalThis.__almeidadaBadgeState = summary;
    return summary;
  }

  await writeLocalFile(summary);
  return summary;
}

function normalizeSummary(input, storageMode) {
  if (Array.isArray(input)) {
    return createBadgeSummary(input, storageMode);
  }

  return createBadgeSummary(input?.badges ?? badgeCatalog, storageMode);
}

export async function getBadgeState() {
  if (redis) {
    const stored = await redis.get(storageKey);

    if (!stored) {
      const seeded = createBadgeSummary(badgeCatalog, "redis");
      await redis.set(storageKey, seeded);
      return seeded;
    }

    return normalizeSummary(stored, "redis");
  }

  return getFallbackState();
}

export async function toggleBadgeState(badgeId) {
  if (!badgeCatalog.some((badge) => badge.id === badgeId)) {
    throw new Error("UNKNOWN_BADGE");
  }

  const current = await getBadgeState();
  const nextBadges = normalizeBadges(current.badges).map((badge) =>
    badge.id === badgeId ? { ...badge, earned: !badge.earned } : badge
  );

  const nextState = createBadgeSummary(
    nextBadges,
    redis ? "redis" : isVercel ? "memory" : "local-file"
  );

  if (redis) {
    await redis.set(storageKey, nextState);
    return nextState;
  }

  return setFallbackState(nextState);
}
