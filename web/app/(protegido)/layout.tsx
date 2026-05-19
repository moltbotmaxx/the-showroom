import Navbar from "@/components/comun/Navbar";
import RutaProtegida from "@/components/autenticacion/RutaProtegida";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RutaProtegida>
      <Navbar />
      {children}
    </RutaProtegida>
  );
}
