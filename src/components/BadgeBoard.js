"use client";

import Image from "next/image";
import Link from "next/link";
import {
  startTransition,
  useEffect,
  useEffectEvent,
  useState
} from "react";

const POLL_INTERVAL_MS = 4000;

async function loadBadges() {
  const response = await fetch("/api/badges", {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error("Nao foi possivel carregar as insignias.");
  }

  return response.json();
}

async function toggleBadge(badgeId) {
  const response = await fetch("/api/badges/toggle", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ badgeId })
  });

  if (!response.ok) {
    throw new Error("Nao foi possivel atualizar a insignia.");
  }

  return response.json();
}

function formatTimestamp(isoString) {
  return new Intl.DateTimeFormat("pt-PT", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(isoString));
}

export function BadgeBoard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [pendingBadgeId, setPendingBadgeId] = useState("");

  const refreshBoard = useEffectEvent(async () => {
    try {
      const nextData = await loadBadges();
      startTransition(() => {
        setData(nextData);
      });
      setError("");
    } catch (refreshError) {
      setError(refreshError.message);
    }
  });

  useEffect(() => {
    refreshBoard();

    const intervalId = setInterval(() => {
      refreshBoard();
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, []);

  const earnedBadges = data?.badges.filter((badge) => badge.earned) ?? [];
  const missingBadges = data?.badges.filter((badge) => !badge.earned) ?? [];

  async function handleToggle(badgeId) {
    if (!data || pendingBadgeId) {
      return;
    }

    const optimisticBadges = data.badges.map((badge) =>
      badge.id === badgeId ? { ...badge, earned: !badge.earned } : badge
    );
    const optimisticData = {
      ...data,
      badges: optimisticBadges,
      earnedCount: optimisticBadges.filter((badge) => badge.earned).length,
      updatedAt: new Date().toISOString()
    };

    setData(optimisticData);
    setPendingBadgeId(badgeId);
    setError("");

    try {
      const nextData = await toggleBadge(badgeId);
      setData(nextData);
    } catch (toggleError) {
      setData(data);
      setError(toggleError.message);
    } finally {
      setPendingBadgeId("");
    }
  }

  return (
    <main className="board-shell">
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Batalha Final</p>
          <h1 className="almeidada-logo">Almeidada</h1>
          <p className="hero-text">
            Cada insignia representa um desafio vencido. Quando o noivo superar
            uma prova, toca na insignia correspondente para atualizar a colecao
            de toda a equipa.
          </p>
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <span className="hero-stat-label">Conquistadas</span>
            <strong>{data?.earnedCount ?? 0}</strong>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-label">Por conquistar</span>
            <strong>
              {data ? data.totalCount - data.earnedCount : badgeFallbackCount}
            </strong>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-label">Sincronizacao</span>
            <strong>{data ? formatTimestamp(data.updatedAt) : "--:--"}</strong>
          </div>
        </div>
      </section>

      <section className="case-board">
        <div className="case-lid">
          <span className="case-lid-badge">Gym Case</span>
          <div className="case-lid-rivets" />
        </div>

        <div className="case-base">
          <section className="badge-section">
            <div className="section-heading">
              <h2>Conquistados</h2>
              <span>{earnedBadges.length}</span>
            </div>
            <div className="badge-grid">
              {earnedBadges.length ? (
                earnedBadges.map((badge) => (
                  <button
                    key={badge.id}
                    type="button"
                    className="badge-card earned"
                    onClick={() => handleToggle(badge.id)}
                    disabled={Boolean(pendingBadgeId)}
                  >
                    <div className="badge-slot">
                      <Image
                        src={badge.image}
                        alt={badge.name}
                        width={188}
                        height={103}
                        className="badge-image"
                      />
                    </div>
                    <span>{badge.name}</span>
                  </button>
                ))
              ) : (
                <div className="empty-state">
                  A colecao ainda esta vazia. A primeira insignia espera pelo
                  primeiro desafio.
                </div>
              )}
            </div>
          </section>

          <section className="badge-section">
            <div className="section-heading">
              <h2>Por conquistar</h2>
              <span>{missingBadges.length}</span>
            </div>
            <div className="badge-grid">
              {missingBadges.map((badge) => (
                <button
                  key={badge.id}
                  type="button"
                  className="badge-card missing"
                  onClick={() => handleToggle(badge.id)}
                  disabled={Boolean(pendingBadgeId)}
                >
                  <div className="badge-slot">
                    <Image
                      src={badge.image}
                      alt={badge.name}
                      width={188}
                      height={103}
                      className="badge-image"
                    />
                  </div>
                  <span>{badge.name}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className="board-footer">
        <p>
          Toquem nas insignias para marcar progresso. O estado e partilhado por
          todos os convidados.
        </p>
        <div className="footer-actions">
          <span className="storage-pill">
            {data?.storageMode === "redis"
              ? "Modo festa: sincronizacao global"
              : "Modo local: liga o Redis antes de publicar"}
          </span>
          <Link href="/" className="back-link">
            Voltar a caixa
          </Link>
        </div>
        {error ? <p className="error-banner">{error}</p> : null}
      </section>
    </main>
  );
}

const badgeFallbackCount = 9;
