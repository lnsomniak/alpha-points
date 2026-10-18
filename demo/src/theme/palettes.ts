import type { Palette } from "../host/theme";
import type { Gradient } from "./solve";

/** The templates' look: the racing gradient, white/5 cards, white/10 borders, gray-400 text, HBSA gold. */
export const ALPFA_DARK: Palette = {
  background: "#16213e",
  surface: "#222c48",
  line: "#2d3751",
  ink: "#ffffff",
  muted: "#99a1af",
  accent: "#ba8f01",
};

export const ALPFA_DARK_GRADIENT: Gradient = { from: "#1a1a2e", via: "#16213e", to: "#0f3460" };

/** PLACEHOLDER: ALPFA's own light mode is designed with Sergio in a later step. */
export const ALPFA_LIGHT: Palette = {
  background: "#f3f1ec",
  surface: "#ffffff",
  line: "#dcd8cf",
  ink: "#1a1a2e",
  muted: "#5c6070",
  accent: "#8a6a00",
};
