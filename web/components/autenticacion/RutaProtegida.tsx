"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";

export default function RutaProtegida({
  children,
  requiereAdmin = false,
}: {
  children: React.ReactNode;
  requiereAdmin?: boolean;
}) {
  const router = useRouter();
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner">
          <div className="loading-spinner__ring" />
          <span className="loading-spinner__text">Verificando acceso...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    router.push("/iniciar-sesion");
    return null;
  }

  if (requiereAdmin && !isAdmin) {
    router.push("/mi-perfil");
    return null;
  }

  return <>{children}</>;
}
