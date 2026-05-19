import RutaProtegida from "@/components/autenticacion/RutaProtegida";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RutaProtegida requiereAdmin>{children}</RutaProtegida>;
}
