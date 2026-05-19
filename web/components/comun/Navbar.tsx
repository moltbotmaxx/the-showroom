"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { logout } from "@/lib/auth";
import { assetPath } from "@/lib/paths";

export default function Navbar() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, user } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <nav className="site-nav">
      <div className="site-nav__inner">
        <Link href="/" className="site-nav__brand" aria-label="The Showroom home">
          <span>THE</span>
          <strong>SHOWROOM</strong>
          <img src={assetPath("/brand/mark-x.png")} alt="" aria-hidden="true" />
        </Link>

        <div className="site-nav__actions">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link
                  href="/admin/usuarios"
                  className="site-nav__link"
                >
                  ADMIN
                </Link>
              )}
              <Link
                href="/mi-perfil"
                className="site-nav__link"
              >
                MI PERFIL
              </Link>
              <button
                onClick={handleLogout}
                className="site-nav__button"
              >
                SALIR
              </button>
            </>
          ) : (
            <Link
              href="/iniciar-sesion"
              className="site-nav__access"
            >
              ACCEDER
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
