"use client";

import type { CSSProperties, PointerEvent } from "react";
import { assetPath } from "@/lib/paths";

type CardVariant = "access" | "blackout" | "emblem";

const cardAssets: Record<
  CardVariant,
  {
    src: string;
    alt: string;
    accent: string;
    accentSoft: string;
    acid: string;
  }
> = {
  access: {
    src: assetPath("/brand/card-access-wave01.png"),
    alt: "The Showroom X Access Wave 01 card",
    accent: "#ff0a8a",
    accentSoft: "rgba(255, 10, 138, 0.32)",
    acid: "#a6ff00",
  },
  blackout: {
    src: assetPath("/brand/card-blackout-x.png"),
    alt: "The Showroom Blackout X Ultra Rare access card",
    accent: "#f90686",
    accentSoft: "rgba(249, 6, 134, 0.35)",
    acid: "#8fff00",
  },
  emblem: {
    src: assetPath("/brand/emblem-card-system.png"),
    alt: "The Showroom official card system emblem",
    accent: "#a6ff00",
    accentSoft: "rgba(166, 255, 0, 0.28)",
    acid: "#ff0a8a",
  },
};

export default function HoloCard({
  variant = "access",
  className = "",
  compact = false,
}: {
  variant?: CardVariant;
  className?: string;
  compact?: boolean;
}) {
  const asset = cardAssets[variant];

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateX = (50 - y) / 7;
    const rotateY = (x - 50) / 6;

    card.style.setProperty("--mx", `${x.toFixed(2)}%`);
    card.style.setProperty("--my", `${y.toFixed(2)}%`);
    card.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
    card.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    const card = event.currentTarget;
    card.style.setProperty("--mx", "50%");
    card.style.setProperty("--my", "42%");
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  const style = {
    "--accent": asset.accent,
    "--accent-soft": asset.accentSoft,
    "--acid": asset.acid,
  } as CSSProperties;

  return (
    <article
      className={`holo-card holo-card--${variant} ${compact ? "holo-card--compact" : ""} ${className}`}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={asset.alt}
    >
      <img className="holo-card__asset" src={asset.src} alt={asset.alt} />
    </article>
  );
}
