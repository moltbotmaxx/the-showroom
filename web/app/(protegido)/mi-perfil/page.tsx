"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { getCardConfig, getBenefitsByLevel } from "@/lib/firestore";

interface CardConfig {
  nombreMostrado: string;
  descripcion: string;
  color: string;
  icono: string;
}

interface Benefit {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
}

export default function MiPerfil() {
  const { user, loading } = useAuth();
  const [cardConfig, setCardConfig] = useState<CardConfig | null>(null);
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const nivel = user?.nivelTarjeta;
    if (nivel) {
      const fetchData = async () => {
        try {
          const config = await getCardConfig(nivel);
          const bens = await getBenefitsByLevel(nivel);
          setCardConfig(config as CardConfig | null);
          setBenefits(bens as Benefit[]);
        } catch (error) {
          console.error("Error cargando datos:", error);
        } finally {
          setLoadingData(false);
        }
      };
      fetchData();
    } else if (!loading) {
      setLoadingData(false);
    }
  }, [user?.nivelTarjeta, loading]);

  if (loading || loadingData) {
    return (
      <div className="loading-page">
        <div className="loading-spinner">
          <div className="loading-spinner__ring" />
          <span className="loading-spinner__text">Cargando perfil...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <p>MEMBER PROFILE</p>
        <h1>
          MI <strong>PERFIL</strong>
        </h1>
      </div>

      {/* Tarjeta de nivel */}
      <div className="profile-card">
        <div className="profile-card__icon">
          {cardConfig?.icono || "🎫"}
        </div>
        <span className="profile-card__label">Nivel</span>
        <h2 className="profile-card__level">
          {cardConfig?.nombreMostrado || user?.nivelTarjeta || "—"}
        </h2>
        <p className="profile-card__desc">{cardConfig?.descripcion}</p>
        <div className="profile-card__member">
          <span>Miembro</span>
          <p>{user?.email}</p>
        </div>
      </div>

      {/* Beneficios */}
      <div className="benefits-section">
        <div className="benefits-heading">
          <p>DESBLOQUEADOS</p>
          <h2>Tus beneficios</h2>
        </div>

        {benefits.length > 0 ? (
          <div className="benefits-grid">
            {benefits.map((benefit) => (
              <div key={benefit.id} className="benefit-cell">
                <div className="benefit-cell__icon">{benefit.icono}</div>
                <div>
                  <h3 className="benefit-cell__name">{benefit.nombre}</h3>
                  <p className="benefit-cell__desc">{benefit.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="benefits-empty">
            <span>🔒</span>
            <p>No hay beneficios desbloqueados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
