import Link from "next/link";

export default function HomePage() {
  return (
    <main className="landing-shell">
      <section className="landing-stage">
        <div className="sky-glow" />

        <div className="landing-copy">
          <p className="eyebrow">Bachelor Party Gym Quest</p>
          <h1 className="almeidada-logo">Almeidada</h1>
          <p className="landing-text">
            O noivo entra na liga das despedidas. Cada desafio vencido desbloqueia
            uma nova insignia para completar a caixa.
          </p>
        </div>

        <Link href="/badges" className="case-link">
          <div className="closed-case" aria-hidden="true">
            <div className="closed-case-top" />
            <div className="closed-case-front">
              <div className="case-button-core" />
            </div>
            <div className="closed-case-shadow" />
          </div>
          <span className="case-cta">Abrir caixa das insignias</span>
        </Link>
      </section>
    </main>
  );
}
