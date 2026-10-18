export type ThemeMode = "light" | "dark";

export interface Palette {
  background: string;
  surface: string;
  line: string;
  ink: string;
  muted: string;
  accent: string;
}

export interface ThemeState {
  mode: ThemeMode;
  palette: Palette | null;
}

const PALETTE_KEYS = ["background", "surface", "line", "ink", "muted", "accent"] as const;
const HEX = /^#[0-9a-f]{6}$/i;

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}

/** A Nexus palette: exactly the six roles, each `#rrggbb`. Anything else is refused. */
export function readPalette(value: unknown): Palette | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const palette: Partial<Palette> = {};
  for (const key of PALETTE_KEYS) {
    const color = record[key];
    if (typeof color !== "string" || !HEX.test(color)) return null;
    palette[key] = color.toLowerCase();
  }
  return palette as Palette;
}

/** The portfolio's saved pick. Read only: this page never writes `sh-*`. */
export function readStoredTheme(): ThemeMode | null {
  try {
    const stored = localStorage.getItem("sh-theme");
    return isThemeMode(stored) ? stored : null;
  } catch {
    // Storage can throw in a sandboxed or private context.
    return null;
  }
}

export function osTheme(): ThemeMode {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function initialTheme(): ThemeMode {
  return readStoredTheme() ?? osTheme();
}

/** Opened on its own with no saved pick, the page follows the OS live. */
export function followOsWhileUnsaved(onChange: (mode: ThemeMode) => void): () => void {
  if (window.parent !== window) return () => {};
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const listener = () => {
    if (readStoredTheme() === null) onChange(osTheme());
  };
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
