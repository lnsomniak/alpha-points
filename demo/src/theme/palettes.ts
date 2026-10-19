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

/** The templates' look mirrored: the navy stops lightened, white/5 cards and white/10 borders flipped, gray-400 to gray-600, HBSA gold kept. */
export const ALPFA_LIGHT: Palette = {
  background: "#eaf0ff",
  surface: "#f7f9ff",
  line: "#ced3e3",
  ink: "#1a1a2e",
  muted: "#4a5565",
  accent: "#ba8f01",
};

export const ALPFA_LIGHT_GRADIENT: Gradient = { from: "#eeefff", via: "#eaf0ff", to: "#e7f1ff" };
