import Link from "next/link";
import Hero from "@/components/landing/Hero";
import HoloCard from "@/components/landing/HoloCard";
import YouTubeSection from "@/components/landing/YouTubeSection";
import { assetPath } from "@/lib/paths";

export default function Home() {
  const rituals = [
    ["01", "ÚNETE", "Accede a la primera serie antes de su apertura pública."],
    ["02", "COLECCIONA", "Reclama tarjetas, beneficios privados y lanzamientos seleccionados."],
    ["03", "DESTACA", "Activa niveles, sellos y experiencias exclusivas para miembros."],
  ];

  const transmissions = [
    "SUBASTAS EN VIVO",
    "PREVIAS PRIVADAS",
    "LANZAMIENTOS SECRETOS",
  ];

  return (
    <main className="showroom-page">
      <Hero />

      <section className="showroom-band" aria-label="Ruta de membresía">
        <div className="showroom-band__inner">
          {rituals.map(([number, title, body]) => (
            <div key={title} className="ritual-cell">
              <span>{number}</span>
              <h2>{title}</h2>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="cards" className="showroom-section showroom-section--cards">
        <div className="section-heading">
          <p>SISTEMA OFICIAL DE TARJETAS</p>
          <h2>Objetos de acceso para miembros seleccionados.</h2>
        </div>

        <div className="card-gallery">
          <HoloCard variant="access" compact />
          <HoloCard variant="blackout" compact />
          <HoloCard variant="emblem" compact />
        </div>
      </section>

      <section className="showroom-section showroom-section--poster">
        <div className="poster-wall">
          <img src={assetPath("/brand/banner-hero.jpg")} alt="" aria-hidden="true" />
        </div>
      </section>

      <YouTubeSection />

      <section className="showroom-section showroom-section--transmission">
        <div className="transmission-grid">
          <div className="transmission-copy">
            <p>SALA PRIVADA</p>
            <h2>El acceso se mueve en tiempo real.</h2>
            <span>
              La experiencia está preparada para contenido en vivo, subastas,
              lanzamientos reservados y entrada por código QR.
            </span>
          </div>

          <div className="signal-stack">
            <div className="signal-artifacts">
              <img
                src={assetPath("/brand/mascot-back.png")}
                alt="Mascota de The Showroom vista desde atrás"
              />
              <img
                src={assetPath("/brand/emblem-card-system.png")}
                alt="Emblema oficial del sistema de tarjetas"
              />
            </div>
            {transmissions.map((label, index) => (
              <div className="signal-card" key={label}>
                <div>
                  <span>0{index + 1}</span>
                  <strong>{label}</strong>
                </div>
                <span className="signal-card__meter" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="showroom-cta">
        <div>
          <p>MIEMBRO WAVE_01</p>
          <h2>Acceso al sistema privado.</h2>
          <span>Una membresía visual, limitada y verificable.</span>
        </div>
        <img
          className="showroom-cta__qr"
          src={assetPath("/brand/qr-showroom.png")}
          alt="Código QR de acceso a The Showroom"
        />
        <Link href="/iniciar-sesion" className="button button--primary">
          Acceder
        </Link>
      </section>

      <footer className="showroom-footer">
        <span>THE SHOWROOM CR</span>
        <span>WAVE_01</span>
        <span>MIEMBROS SELECCIONADOS</span>
      </footer>
    </main>
  );
}
