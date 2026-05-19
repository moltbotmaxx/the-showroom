import Link from "next/link";
import { assetPath } from "@/lib/paths";

export default function Hero() {
  return (
    <section className="showroom-hero">
      <img
        className="showroom-hero__image"
        src={assetPath("/brand/banner-join-the-x.jpg")}
        alt=""
        aria-hidden="true"
      />

      <div className="showroom-hero__scrim" aria-hidden="true" />

      <div className="showroom-hero__content">
        <div className="showroom-hero__copy">
          <span className="hero-lockup__join">WAVE_01</span>
          <h1>THE SHOWROOM</h1>

          <div className="showroom-hero__actions">
            <Link href="/iniciar-sesion" className="button button--primary">
              Acceder
            </Link>
            <a href="#cards" className="button button--ghost">
              Ver tarjetas
            </a>
          </div>

          <div className="showroom-hero__signals" aria-label="Señales de acceso">
            <span>Acceso verificado</span>
            <span>Miembros seleccionados</span>
            <span>Serie limitada</span>
          </div>
        </div>
      </div>
    </section>
  );
}
