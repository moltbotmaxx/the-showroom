"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/useAuth";
import {
  getAllCardConfigs,
  updateCardConfig,
  getAllBenefits,
  createBenefit,
  updateBenefit,
  deleteBenefit,
  logAuditAction,
} from "@/lib/firestore";

interface CardConfigRecord {
  id: string;
  nombreMostrado?: string;
  descripcion?: string;
  color?: string;
  icono?: string;
  orden?: number;
}

interface BenefitRecord {
  id: string;
  nivelTarjeta?: string;
  nombre?: string;
  descripcion?: string;
  icono?: string;
  orden?: number;
}

const LEVELS = ["ACCESS", "HUNTERS", "ELITE_X", "LEGENDARY", "SECRET"];

export default function AdminTarjetas() {
  const { user: admin } = useAuth();
  const [cards, setCards] = useState<CardConfigRecord[]>([]);
  const [benefits, setBenefits] = useState<BenefitRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ACCESS");
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);

  // Card edit modal
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editCard, setEditCard] = useState<CardConfigRecord | null>(null);
  const [cardNombre, setCardNombre] = useState("");
  const [cardDesc, setCardDesc] = useState("");
  const [cardColor, setCardColor] = useState("#FF00FF");
  const [cardIcono, setCardIcono] = useState("");

  // Benefit edit modal
  const [benefitModalOpen, setBenefitModalOpen] = useState(false);
  const [editBenefit, setEditBenefit] = useState<BenefitRecord | null>(null);
  const [benNombre, setBenNombre] = useState("");
  const [benDesc, setBenDesc] = useState("");
  const [benIcono, setBenIcono] = useState("");
  const [benOrden, setBenOrden] = useState(1);

  const [saving, setSaving] = useState(false);

  const showToast = (msg: string, error = false) => {
    setToast({ msg, error });
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = useCallback(async () => {
    try {
      const [c, b] = await Promise.all([getAllCardConfigs(), getAllBenefits()]);
      setCards(c as CardConfigRecord[]);
      setBenefits(b as BenefitRecord[]);
    } catch (err) {
      console.error("Error cargando datos:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Card Config ──
  const openEditCard = (card: CardConfigRecord) => {
    setEditCard(card);
    setCardNombre(card.nombreMostrado || "");
    setCardDesc(card.descripcion || "");
    setCardColor(card.color || "#FF00FF");
    setCardIcono(card.icono || "");
    setCardModalOpen(true);
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCard) return;
    setSaving(true);
    try {
      await updateCardConfig(editCard.id, {
        nombreMostrado: cardNombre,
        descripcion: cardDesc,
        color: cardColor,
        icono: cardIcono,
      });
      await logAuditAction(admin?.uid || "", "TARJETA_EDITADA", editCard.id, {
        nombreMostrado: cardNombre,
        color: cardColor,
      });
      showToast("Tarjeta actualizada");
      setCardModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Error", true);
    } finally {
      setSaving(false);
    }
  };

  // ── Benefits ──
  const openCreateBenefit = () => {
    setEditBenefit(null);
    setBenNombre("");
    setBenDesc("");
    setBenIcono("🎁");
    setBenOrden(
      levelBenefits.length > 0
        ? Math.max(...levelBenefits.map((b) => b.orden || 0)) + 1
        : 1
    );
    setBenefitModalOpen(true);
  };

  const openEditBenefit = (b: BenefitRecord) => {
    setEditBenefit(b);
    setBenNombre(b.nombre || "");
    setBenDesc(b.descripcion || "");
    setBenIcono(b.icono || "");
    setBenOrden(b.orden || 1);
    setBenefitModalOpen(true);
  };

  const handleSaveBenefit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editBenefit) {
        await updateBenefit(editBenefit.id, {
          nombre: benNombre,
          descripcion: benDesc,
          icono: benIcono,
          orden: benOrden,
        });
        await logAuditAction(
          admin?.uid || "",
          "BENEFICIO_EDITADO",
          editBenefit.id,
          { nombre: benNombre }
        );
        showToast("Beneficio actualizado");
      } else {
        const newId = await createBenefit({
          nivelTarjeta: activeTab,
          nombre: benNombre,
          descripcion: benDesc,
          icono: benIcono,
          orden: benOrden,
        });
        await logAuditAction(admin?.uid || "", "BENEFICIO_CREADO", newId, {
          nivelTarjeta: activeTab,
          nombre: benNombre,
        });
        showToast("Beneficio creado");
      }
      setBenefitModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Error", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBenefit = async (b: BenefitRecord) => {
    if (!confirm(`Eliminar beneficio "${b.nombre}"?`)) return;
    try {
      await deleteBenefit(b.id);
      await logAuditAction(admin?.uid || "", "BENEFICIO_ELIMINADO", b.id, {
        nombre: b.nombre,
        nivelTarjeta: b.nivelTarjeta,
      });
      showToast("Beneficio eliminado");
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Error", true);
    }
  };

  const activeCardConfig = cards.find((c) => c.id === activeTab);
  const levelBenefits = benefits
    .filter((b) => b.nivelTarjeta === activeTab)
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner">
          <div className="loading-spinner__ring" />
          <span className="loading-spinner__text">Cargando tarjetas...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-heading">
        <div className="admin-heading__title">
          <p>ADMIN PANEL</p>
          <h1>Tarjetas</h1>
        </div>
        <Link href="/admin/usuarios" className="button button--ghost">
          Usuarios
        </Link>
      </div>

      {/* Level tabs */}
      <div className="admin-tabs">
        {LEVELS.map((level) => (
          <button
            key={level}
            className={`admin-tab ${activeTab === level ? "admin-tab--active" : ""}`}
            onClick={() => setActiveTab(level)}
          >
            {level.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Active card config */}
      {activeCardConfig && (
        <div className="card-config-cell" style={{ marginBottom: "2rem" }}>
          <div className="card-config-cell__header">
            <span className="card-config-cell__icon">
              {activeCardConfig.icono}
            </span>
            <div>
              <h2 className="card-config-cell__name">
                {activeCardConfig.nombreMostrado}
              </h2>
              <span className="card-config-cell__id">{activeCardConfig.id}</span>
            </div>
          </div>
          <p style={{ margin: "0 0 1rem", color: "var(--muted)", fontSize: "0.92rem" }}>
            {activeCardConfig.descripcion}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span
              style={{
                display: "inline-block",
                width: "1.2rem",
                height: "1.2rem",
                borderRadius: "3px",
                background: activeCardConfig.color || "#FF00FF",
              }}
            />
            <span style={{ color: "var(--dim)", fontFamily: "var(--font-geist-mono), monospace", fontSize: "0.78rem" }}>
              {activeCardConfig.color}
            </span>
            <button
              className="admin-btn"
              onClick={() => openEditCard(activeCardConfig)}
              style={{ marginLeft: "auto" }}
            >
              Editar tarjeta
            </button>
          </div>
        </div>
      )}

      {/* Benefits for this level */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
        <h3 style={{
          margin: 0,
          color: "var(--white)",
          fontFamily: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif",
          fontSize: "1.6rem",
          textTransform: "uppercase",
        }}>
          Beneficios — {activeTab.replace("_", " ")}
        </h3>
        <button className="button button--primary" onClick={openCreateBenefit}>
          + Agregar
        </button>
      </div>

      {levelBenefits.length === 0 ? (
        <div className="benefits-empty">
          <span>📦</span>
          <p>No hay beneficios para este nivel.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>Icono</th>
                <th>Nombre</th>
                <th>Descripcion</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {levelBenefits.map((b) => (
                <tr key={b.id}>
                  <td>{b.orden}</td>
                  <td style={{ fontSize: "1.4rem" }}>{b.icono}</td>
                  <td>{b.nombre}</td>
                  <td>{b.descripcion}</td>
                  <td>
                    <div className="admin-table__actions">
                      <button
                        className="admin-btn"
                        onClick={() => openEditBenefit(b)}
                      >
                        Editar
                      </button>
                      <button
                        className="admin-btn admin-btn--danger"
                        onClick={() => handleDeleteBenefit(b)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Card Config Modal */}
      {cardModalOpen && (
        <div className="admin-overlay" onClick={() => setCardModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>Editar tarjeta</h2>
              <button
                className="admin-modal__close"
                onClick={() => setCardModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <form className="admin-modal__form" onSubmit={handleSaveCard}>
              <div>
                <label>Nombre mostrado</label>
                <input
                  type="text"
                  value={cardNombre}
                  onChange={(e) => setCardNombre(e.target.value)}
                  required
                />
              </div>
              <div>
                <label>Descripcion</label>
                <input
                  type="text"
                  value={cardDesc}
                  onChange={(e) => setCardDesc(e.target.value)}
                />
              </div>
              <div>
                <label>Color (hex)</label>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    type="color"
                    value={cardColor}
                    onChange={(e) => setCardColor(e.target.value)}
                    style={{ width: "3rem", height: "2.5rem", padding: "0.2rem", cursor: "pointer" }}
                  />
                  <input
                    type="text"
                    value={cardColor}
                    onChange={(e) => setCardColor(e.target.value)}
                    placeholder="#FF00FF"
                  />
                </div>
              </div>
              <div>
                <label>Icono (emoji)</label>
                <input
                  type="text"
                  value={cardIcono}
                  onChange={(e) => setCardIcono(e.target.value)}
                  placeholder="🎫"
                />
              </div>
              <div className="admin-modal__actions">
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => setCardModalOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={saving}
                >
                  {saving ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Benefit Modal */}
      {benefitModalOpen && (
        <div className="admin-overlay" onClick={() => setBenefitModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editBenefit ? "Editar beneficio" : "Nuevo beneficio"}</h2>
              <button
                className="admin-modal__close"
                onClick={() => setBenefitModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <form className="admin-modal__form" onSubmit={handleSaveBenefit}>
              <div>
                <label>Nombre</label>
                <input
                  type="text"
                  value={benNombre}
                  onChange={(e) => setBenNombre(e.target.value)}
                  required
                  placeholder="Nombre del beneficio"
                />
              </div>
              <div>
                <label>Descripcion</label>
                <input
                  type="text"
                  value={benDesc}
                  onChange={(e) => setBenDesc(e.target.value)}
                  placeholder="Breve descripcion"
                />
              </div>
              <div>
                <label>Icono (emoji)</label>
                <input
                  type="text"
                  value={benIcono}
                  onChange={(e) => setBenIcono(e.target.value)}
                  placeholder="💎"
                />
              </div>
              <div>
                <label>Orden</label>
                <input
                  type="number"
                  value={benOrden}
                  onChange={(e) => setBenOrden(Number(e.target.value))}
                  min={1}
                />
              </div>
              <div className="admin-modal__actions">
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => setBenefitModalOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={saving}
                >
                  {saving ? "Guardando..." : editBenefit ? "Guardar" : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.error ? "toast--error" : ""}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
