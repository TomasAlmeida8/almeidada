import { toggleBadgeState } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const badgeId = body?.badgeId;

  if (!badgeId || typeof badgeId !== "string") {
    return Response.json(
      { error: "badgeId is required" },
      { status: 400 }
    );
  }

  try {
    const state = await toggleBadgeState(badgeId);

    return Response.json(state, {
      headers: {
        "Cache-Control": "no-store, max-age=0"
      }
    });
  } catch (error) {
    if (error.message === "UNKNOWN_BADGE") {
      return Response.json({ error: "Unknown badge" }, { status: 404 });
    }

    return Response.json(
      { error: "Failed to update badge state" },
      { status: 500 }
    );
  }
}
