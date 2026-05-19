export const NIVELES = ["ACCESS", "HUNTERS", "ELITE_X", "LEGENDARY", "SECRET"] as const;
export type NivelTarjeta = typeof NIVELES[number];

export const NIVEL_COLORES: Record<string, string> = {
  ACCESS: "#ff00ff",
  HUNTERS: "#ff00ff",
  ELITE_X: "#ff00ff",
  LEGENDARY: "#FFD700",
  SECRET: "#ff0040",
};
