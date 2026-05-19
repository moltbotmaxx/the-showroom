import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { assetPath } from "@/lib/paths";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Showroom | Acceso privado",
  description: "Tarjetas de acceso, lanzamientos seleccionados y experiencias privadas para miembros de The Showroom.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const textureVars = {
    "--texture-grunge": `url("${assetPath("/brand/texture-grunge.png")}")`,
    "--texture-holo": `url("${assetPath("/brand/texture-holo.png")}")`,
  } as CSSProperties;

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={textureVars}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
