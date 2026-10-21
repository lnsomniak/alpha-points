import { clampChroma, converter, formatHex, interpolate, wcagContrast } from "culori";
import type { Oklch } from "culori";
import type { Palette, ThemeState } from "../host/theme";
import { FAMILIAS } from "../data/seed";
import { ALPFA_DARK, ALPFA_DARK_GRADIENT, ALPFA_LIGHT, ALPFA_LIGHT_GRADIENT } from "./palettes";

const toOklch = converter("oklch");
const toHsl = converter("hsl");

/** WCAG 1.4.3 for text, 1.4.11 for marks that are not text. */
export const TEXT_FLOOR = 4.5;
export const MARK_FLOOR = 3.0;

export const mix = (a: string, b: string, t: number): string => formatHex(interpolate([a, b], "oklab")(t));


function isDarkGround(hex: string): boolean {
  return wcagContrast(hex, "#000000") < wcagContrast(hex, "#ffffff");
}

/**
 * Keeps hue and chroma and walks lightness away from the backgrounds until the
 * colour clears `floor` against every one of them. A colour that already clears
 * comes back unchanged, so ALPFA's own dark look survives wherever it reads.
 */
export function solveTone(start: string | Oklch, backgrounds: readonly string[], floor: number): string {
  const base = typeof start === "string" ? toOklch(start) : start;
  if (!base) throw new Error(`solveTone: unreadable colour ${String(start)}`);
  const lighten = isDarkGround(backgrounds[0] ?? "#000000");
  const step = lighten ? 0.01 : -0.01;
  const clears = (hex: string) => backgrounds.every((bg) => wcagContrast(hex, bg) >= floor);

  let l = base.l;
  let hex = formatHex(clampChroma({ ...base, l }, "oklch"));
  for (let i = 0; i < 100 && !clears(hex); i++) {
    const next = l + step;
    if (next <= 0 || next >= 1) break;
    l = next;
    hex = formatHex(clampChroma({ ...base, l }, "oklch"));
  }
  return hex;
}

// Nexus's gain and loss anchors (src/theme/derive.ts), so ALPFA's green on Paper is Nexus's.
const SLATE_GROUND = "#1E2530";
const PAPER_GROUND = "#EDE7DA";
const NEXUS_SOLVES = {
  gain: { dark: "#7FA88A", light: "#3F6B4E" },
  loss: { dark: "#C4543A", light: "#9E3B28" },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpHue = (a: number, b: number, t: number) => a + ((((b - a + 540) % 360) - 180) * t);

/** Nexus's anchored solve: HSL interpolated on ground lightness, deliberately unclamped. */
export function nexusSolve(ground: string, which: keyof typeof NEXUS_SOLVES): string {
  const l = (hex: string) => toHsl(hex)?.l ?? 0;
  const t = (l(ground) - l(SLATE_GROUND)) / (l(PAPER_GROUND) - l(SLATE_GROUND));
  const dark = toHsl(NEXUS_SOLVES[which].dark);
  const light = toHsl(NEXUS_SOLVES[which].light);
  if (!dark || !light) throw new Error("nexusSolve: unreadable anchor");
  const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
  return formatHex({
    mode: "hsl",
    h: lerpHue(dark.h ?? 0, light.h ?? 0, t),
    s: clamp01(lerp(dark.s, light.s, t)),
    l: clamp01(lerp(dark.l, light.l, t)),
  });
}

const oklch = (l: number, c: number, h: number): Oklch => ({ mode: "oklch", l: l / 100, c, h });

// ALPFA's own fixed hues: the Tailwind colours the templates use on the dark ground.
const FIXED = {
  gain: oklch(79.2, 0.209, 151.711),
  gainMark: oklch(72.3, 0.219, 149.579),
  loss: oklch(70.4, 0.191, 22.216),
  lossMark: oklch(57.7, 0.245, 27.325),
  info: oklch(70.7, 0.165, 254.624),
  infoMark: oklch(62.3, 0.214, 259.815),
  violet: oklch(71.4, 0.203, 305.504),
  gold: oklch(85.2, 0.199, 91.936),
  silver: oklch(87.2, 0.01, 258.338),
  silverMark: oklch(70.7, 0.022, 261.325),
  bronze: oklch(66.6, 0.179, 58.318),
  warn: oklch(75, 0.183, 55.934),
};

export interface Gradient {
  from: string;
  via: string;
  to: string;
}

/** The ALPFA sweep under any ground: nudged toward ink, the ground, tinted by the accent's triadic partner. */
export function gradientFor(p: Palette): Gradient {
  const accent = toOklch(p.accent);
  const ground = toOklch(p.background);
  const partner = formatHex(
    clampChroma({ mode: "oklch", l: ground?.l ?? 0.5, c: Math.max(accent?.c ?? 0, 0.08), h: ((accent?.h ?? 0) + 120) % 360 }, "oklch"),
  );
  return { from: mix(p.background, p.ink, 0.04), via: p.background, to: mix(p.background, partner, 0.22) };
}

/** The sweep a theme paints: ALPFA's own stops, or the one derived from a spread palette. */
export function themeGradient(theme: ThemeState): Gradient {
  if (theme.palette !== null) return gradientFor(theme.palette);
  return theme.mode === "dark" ? ALPFA_DARK_GRADIENT : ALPFA_LIGHT_GRADIENT;
}

const GLOW_LIGHTNESS = 0.6;
const GLOW_GAIN = 4;
const GLOW_MAX_CHROMA = 0.16;

/**
 * The colours the portfolio glows in around ALPFA: each stop of the theme's sweep
 * at a mid-tone, its own tint amplified. Neutral grounds stay neutral; the page's
 * backdrop is untouched.
 */
export function themeGlow(theme: ThemeState): Gradient {
  const lift = (hex: string): string => {
    const base = toOklch(hex);
    if (!base) throw new Error(`themeGlow: unreadable colour ${hex}`);
    const c = Math.min(base.c * GLOW_GAIN, GLOW_MAX_CHROMA);
    return formatHex(clampChroma({ mode: "oklch", l: GLOW_LIGHTNESS, c, h: base.h }, "oklch"));
  };
  const g = themeGradient(theme);
  return { from: lift(g.from), via: lift(g.via), to: lift(g.to) };
}

export type ThemeVars = Record<string, string>;

/** Every CSS variable the screens read, for one theme. Pure, so tests can run all 16 palettes. */
export function resolveTheme(theme: ThemeState): ThemeVars {
  const own = theme.palette === null;
  const p = theme.palette ?? (theme.mode === "dark" ? ALPFA_DARK : ALPFA_LIGHT);
  const g = themeGradient(theme);
  const raised = mix(p.surface, p.ink, 0.05);
  const raised2 = mix(p.surface, p.ink, 0.1);
  const grounds = [g.from, g.via, g.to, p.surface, raised, raised2];

  const vars: ThemeVars = {
    "--ground": p.background,
    "--surface": p.surface,
    "--raised": raised,
    "--raised-2": raised2,
    "--line": p.line,
    "--ink": p.ink,
    "--ink-soft": mix(p.ink, p.muted, 0.35),
    "--muted": p.muted,
    "--accent": p.accent,
    "--grad-from": g.from,
    "--grad-via": g.via,
    "--grad-to": g.to,
    "--nav": own ? (theme.mode === "dark" ? "rgb(0 0 0 / 0.5)" : "rgb(255 255 255 / 0.5)") : p.surface,
    "--footer": own ? (theme.mode === "dark" ? "rgb(0 0 0 / 0.3)" : "rgb(255 255 255 / 0.3)") : p.surface,
  };

  const markOf = (start: string | Oklch) => solveTone(start, grounds, MARK_FLOOR);
  const labelOn = (fill: string) =>
    [p.ink, p.background, "#ffffff", "#000000"].reduce((best, c) => (wcagContrast(c, fill) > wcagContrast(best, fill) ? c : best));
  const textOn = (start: string | Oklch, mark: string) =>
    solveTone(start, [...grounds, mix(raised, mark, 0.2)], TEXT_FLOOR);

  const gainStart = own ? FIXED.gain : nexusSolve(p.background, "gain");
  const lossStart = own ? FIXED.loss : nexusSolve(p.background, "loss");
  const gainMark = markOf(own ? FIXED.gainMark : gainStart);
  const lossMark = markOf(own ? FIXED.lossMark : lossStart);
  const infoMark = markOf(FIXED.infoMark);
  const violetMark = markOf(FIXED.violet);
  const goldMark = markOf(FIXED.gold);
  const silverMark = markOf(FIXED.silverMark);
  const bronzeMark = markOf(FIXED.bronze);

  Object.assign(vars, {
    "--gain": textOn(gainStart, gainMark),
    "--gain-mark": gainMark,
    "--loss": textOn(lossStart, lossMark),
    "--loss-mark": lossMark,
    "--on-loss": labelOn(lossMark),
    "--on-accent": labelOn(p.accent),
    "--accent-ink": textOn(p.accent, p.accent),
    "--on-gain-mark": labelOn(gainMark),
    "--focus": markOf(p.accent),
    "--info": textOn(FIXED.info, infoMark),
    "--info-mark": infoMark,
    "--violet": textOn(FIXED.violet, violetMark),
    "--violet-mark": violetMark,
    "--gold": textOn(FIXED.gold, goldMark),
    "--gold-mark": goldMark,
    "--silver": textOn(FIXED.silver, silverMark),
    "--silver-mark": silverMark,
    "--bronze": textOn(FIXED.bronze, bronzeMark),
    "--bronze-mark": bronzeMark,
    "--warn": textOn(FIXED.warn, bronzeMark),
  });

  for (const f of FAMILIAS) {
    const mark = markOf(f.color);
    vars[`--familia-${f.id}-mark`] = mark;
    vars[`--familia-${f.id}-text`] = textOn(f.color, mark);
  }
  return vars;
}
