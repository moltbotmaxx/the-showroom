"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/useAuth";
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUserDoc,
  logAuditAction,
} from "@/lib/firestore";
import {
  createUserWithEmailAndPassword,
  getAuth,
} from "firebase/auth";
import app from "@/lib/firebase";

interface UserRecord {
  id: string;
  email?: string;
  nombre?: string;
  nivelTarjeta?: string;
  esAdmin?: boolean;
}

const LEVELS = ["ACCESS", "HUNTERS", "ELITE_X", "LEGENDARY", "SECRET"];

export default function AdminUsuarios() {
  const { user: admin } = useAuth();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);

  // Form state
  const [formEmail, setFormEmail] = useState("");
  const [formNombre, setFormNombre] = useState("");
  const [formNivel, setFormNivel] = useState("ACCESS");
  const [formEsAdmin, setFormEsAdmin] = useState(false);
  const [formPassword, setFormPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const data = await getAllUsers();
      setUsers(data as UserRecord[]);
    } catch (err) {
      console.error("Error cargando usuarios:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const showToast = (msg: string, error = false) => {
    setToast({ msg, error });
    setTimeout(() => setToast(null), 3000);
  };

  const openCreate = () => {
    setEditingUser(null);
    setFormEmail("");
    setFormNombre("");
    setFormNivel("ACCESS");
    setFormEsAdmin(false);
    setFormPassword("");
    setModalOpen(true);
  };

  const openEdit = (u: UserRecord) => {
    setEditingUser(u);
    setFormEmail(u.email || "");
    setFormNombre(u.nombre || "");
    setFormNivel(u.nivelTarjeta || "ACCESS");
    setFormEsAdmin(u.esAdmin || false);
    setFormPassword("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingUser) {
        // Editar usuario existente
        const cambios: Record<string, unknown> = {
          nombre: formNombre,
          nivelTarjeta: formNivel,
          esAdmin: formEsAdmin,
        };
        await updateUser(editingUser.id, cambios);
        await logAuditAction(
          admin?.uid || "",
          editingUser.nivelTarjeta !== formNivel
            ? "NIVEL_CAMBIADO"
            : "USUARIO_EDITADO",
          editingUser.id,
          {
            antes: {
              nombre: editingUser.nombre,
              nivelTarjeta: editingUser.nivelTarjeta,
              esAdmin: editingUser.esAdmin,
            },
            despues: cambios,
          }
        );
        showToast("Usuario actualizado");
      } else {
        // Crear usuario nuevo con Firebase Auth
        const secondaryAuth = getAuth(app);
        const cred = await createUserWithEmailAndPassword(
          secondaryAuth,
          formEmail,
          formPassword
        );
        await createUser(cred.user.uid, {
          email: formEmail,
          nombre: formNombre,
          nivelTarjeta: formNivel,
          esAdmin: formEsAdmin,
        });
        await logAuditAction(admin?.uid || "", "USUARIO_CREADO", cred.user.uid, {
          email: formEmail,
          nivelTarjeta: formNivel,
        });
        showToast("Usuario creado");
      }
      closeModal();
      await loadUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      showToast(msg, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u: UserRecord) => {
    if (!confirm(`Eliminar a ${u.email}? Esta accion no se puede deshacer.`)) {
      return;
    }
    try {
      await deleteUserDoc(u.id);
      await logAuditAction(admin?.uid || "", "USUARIO_ELIMINADO", u.id, {
        email: u.email,
        nivelTarjeta: u.nivelTarjeta,
      });
      showToast("Usuario eliminado");
      await loadUsers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      showToast(msg, true);
    }
  };

  const filtered = users.filter((u) => {
    const term = search.toLowerCase();
    return (
      (u.email || "").toLowerCase().includes(term) ||
      (u.nombre || "").toLowerCase().includes(term) ||
      (u.nivelTarjeta || "").toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner">
          <div className="loading-spinner__ring" />
          <span className="loading-spinner__text">Cargando usuarios...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-heading">
        <div className="admin-heading__title">
          <p>ADMIN PANEL</p>
          <h1>Usuarios</h1>
        </div>
        <div style={{ display: "flex", gap: "0.65rem" }}>
          <Link href="/admin/tarjetas" className="button button--ghost">
            Tarjetas
          </Link>
          <button className="button button--primary" onClick={openCreate}>
            + Crear usuario
          </button>
        </div>
      </div>

      <div className="admin-search">
        <span className="admin-search__icon">🔍</span>
        <input
          type="text"
          placeholder="Buscar por email, nombre o nivel..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Nombre</th>
              <th>Nivel</th>
              <th>Admin</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem" }}>
                  No se encontraron usuarios.
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id}>
                  <td>{u.email}</td>
                  <td>{u.nombre || "—"}</td>
                  <td>
                    <span className="admin-table__level">
                      {u.nivelTarjeta || "—"}
                    </span>
                  </td>
                  <td>{u.esAdmin ? "Si" : "No"}</td>
                  <td>
                    <div className="admin-table__actions">
                      <button
                        className="admin-btn"
                        onClick={() => openEdit(u)}
                      >
                        Editar
                      </button>
                      <button
                        className="admin-btn admin-btn--danger"
                        onClick={() => handleDelete(u)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="admin-overlay" onClick={closeModal}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editingUser ? "Editar usuario" : "Crear usuario"}</h2>
              <button className="admin-modal__close" onClick={closeModal}>
                ✕
              </button>
            </div>

            <form className="admin-modal__form" onSubmit={handleSave}>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  required
                  disabled={!!editingUser}
                  placeholder="usuario@email.com"
                />
              </div>

              {!editingUser && (
                <div>
                  <label>Contrasena</label>
                  <input
                    type="password"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Minimo 6 caracteres"
                  />
                </div>
              )}

              <div>
                <label>Nombre</label>
                <input
                  type="text"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  placeholder="Nombre del miembro"
                />
              </div>

              <div>
                <label>Nivel de tarjeta</label>
                <select
                  value={formNivel}
                  onChange={(e) => setFormNivel(e.target.value)}
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={formEsAdmin}
                    onChange={(e) => setFormEsAdmin(e.target.checked)}
                    style={{ width: "auto" }}
                  />
                  Es administrador
                </label>
              </div>

              <div className="admin-modal__actions">
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={closeModal}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={saving}
                >
                  {saving ? "Guardando..." : editingUser ? "Guardar" : "Crear"}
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
