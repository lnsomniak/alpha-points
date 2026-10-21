import { converter, differenceCiede2000, formatHex, interpolate, wcagContrast } from "culori";
import { describe, expect, it } from "vitest";
import type { Palette, ThemeMode } from "../host/theme";
import { FAMILIAS } from "../data/seed";
import nexusPalettes from "./nexusPalettes.fixture.json";
import { ALPFA_DARK, ALPFA_LIGHT } from "./palettes";
import { MARK_FLOOR, TEXT_FLOOR, mix, nexusSolve, resolveTheme, solveTone, themeGlow, themeGradient } from "./solve";

// Captured from the Nexus demo's own themeList(): what the portfolio sends when a theme is spread.
const THEMES = nexusPalettes as { id: string; mode: ThemeMode; palette: Palette }[];

const TEXT = ["--accent-ink", "--gain", "--loss", "--info", "--violet", "--gold", "--silver", "--bronze", ...FAMILIAS.map((f) => `--familia-${f.id}-text`)];
const MARKS = [
  "--gain-mark",
  "--loss-mark",
  "--info-mark",
  "--violet-mark",
  "--gold-mark",
  "--silver-mark",
  "--bronze-mark",
  "--focus",
  ...FAMILIAS.map((f) => `--familia-${f.id}-mark`),
];
const BACKDROPS = ["--grad-from", "--grad-via", "--grad-to", "--surface", "--raised", "--raised-2"];

const cases = [
  ...THEMES.map((t) => ({ name: t.id, theme: { mode: t.mode, palette: t.palette } })),
  { name: "alpfa dark", theme: { mode: "dark" as const, palette: null } },
  { name: "alpfa light", theme: { mode: "light" as const, palette: null } },
];

describe("resolveTheme", () => {
  it("covers all sixteen Nexus palettes", () => {
    expect(THEMES).toHaveLength(16);
    expect(new Set(THEMES.map((t) => t.mode))).toEqual(new Set(["light", "dark"]));
  });

  it.each(cases)("$name: every toned text colour clears 4.5:1 on every backdrop", ({ theme }) => {
    const vars = resolveTheme(theme);
    for (const text of TEXT) {
      for (const bg of BACKDROPS) {
        expect(wcagContrast(vars[text]!, vars[bg]!), `${text} on ${bg}`).toBeGreaterThanOrEqual(TEXT_FLOOR);
      }
    }
  });

  it.each(cases)("$name: every toned mark clears 3:1 on every backdrop", ({ theme }) => {
    const vars = resolveTheme(theme);
    for (const mark of MARKS) {
      for (const bg of BACKDROPS) {
        expect(wcagContrast(vars[mark]!, vars[bg]!), `${mark} on ${bg}`).toBeGreaterThanOrEqual(MARK_FLOOR);
      }
    }
  });

  it.each(cases)("$name: badge text clears 4.5:1 on its own tint", ({ theme }) => {
    const vars = resolveTheme(theme);
    const accentTint = mix(vars["--raised"]!, vars["--accent"]!, 0.2);
    expect(wcagContrast(vars["--accent-ink"]!, accentTint), "--accent-ink on its tint").toBeGreaterThanOrEqual(TEXT_FLOOR);
    for (const name of ["gain", "loss", "info", "violet", "gold"]) {
      const tint = mix(vars["--raised"]!, vars[`--${name}-mark`]!, 0.2);
      expect(wcagContrast(vars[`--${name}`]!, tint), `--${name} on its tint`).toBeGreaterThanOrEqual(TEXT_FLOOR);
    }
  });

  it.each(cases)("$name: button labels clear 4.5:1 on their fills", ({ theme }) => {
    const vars = resolveTheme(theme);
    expect(wcagContrast(vars["--on-accent"]!, vars["--accent"]!), "--on-accent").toBeGreaterThanOrEqual(TEXT_FLOOR);
    expect(wcagContrast(vars["--on-loss"]!, vars["--loss-mark"]!), "--on-loss").toBeGreaterThanOrEqual(TEXT_FLOOR);
  });

  it.each(cases)("$name: the streak tick clears 3:1 on its green square", ({ theme }) => {
    const vars = resolveTheme(theme);
    expect(wcagContrast(vars["--on-gain-mark"]!, vars["--gain-mark"]!)).toBeGreaterThanOrEqual(MARK_FLOOR);
  });

  it("builds ALPFA's own light from the original: lightened navy stops, true gold as the fill", () => {
    const vars = resolveTheme({ mode: "light", palette: null });
    expect([vars["--grad-from"], vars["--grad-via"], vars["--grad-to"]]).toEqual(["#eeefff", "#eaf0ff", "#e7f1ff"]);
    expect(vars["--ink"]).toBe("#1a1a2e");
    expect(vars["--muted"]).toBe("#4a5565");
    expect(vars["--accent"]).toBe("#ba8f01");
    expect(vars["--accent-ink"]).not.toBe("#ba8f01");
  });

  it("uses the spread palette's six roles as given", () => {
    const slate = THEMES.find((t) => t.id === "slate")!;
    const vars = resolveTheme({ mode: "dark", palette: slate.palette });
    expect(vars["--ground"]).toBe(slate.palette.background);
    expect(vars["--surface"]).toBe(slate.palette.surface);
    expect(vars["--accent"]).toBe(slate.palette.accent);
  });

  it("keeps ALPFA's own dark look: the template gradient and the original colours where they read", () => {
    const vars = resolveTheme({ mode: "dark", palette: null });
    expect([vars["--grad-from"], vars["--grad-via"], vars["--grad-to"]]).toEqual(["#1a1a2e", "#16213e", "#0f3460"]);
    expect(vars["--ground"]).toBe(ALPFA_DARK.background);
    expect(vars["--familia-3-mark"]).toBe("#00d2be");
    expect(converter("oklch")(vars["--gain-mark"]!)?.l).toBeCloseTo(0.723, 2);
  });

  it("tones green to the ground: darker on Paper than on a dark theme", () => {
    const paper = THEMES.find((t) => t.id === "paper")!;
    const slate = THEMES.find((t) => t.id === "slate")!;
    const onPaper = resolveTheme({ mode: "light", palette: paper.palette })["--gain"]!;
    const onSlate = resolveTheme({ mode: "dark", palette: slate.palette })["--gain"]!;
    expect(wcagContrast(onPaper, "#000000")).toBeLessThan(wcagContrast(onSlate, "#000000"));
  });
});

describe("nexusSolve", () => {
  it("reproduces Nexus's published Slate and Paper values exactly", () => {
    expect(nexusSolve("#1E2530", "gain")).toBe("#7fa88a");
    expect(nexusSolve("#EDE7DA", "gain")).toBe("#3f6b4e");
    expect(nexusSolve("#1E2530", "loss")).toBe("#c4543a");
    expect(nexusSolve("#EDE7DA", "loss")).toBe("#9e3b28");
  });
});

describe("solveTone", () => {
  it("leaves a colour that already clears unchanged", () => {
    expect(solveTone("#ffffff", ["#000000"], TEXT_FLOOR)).toBe("#ffffff");
  });

  it("darkens on a light ground and lightens on a dark one until it clears", () => {
    const onLight = solveTone("#ffd700", ["#ffffff"], TEXT_FLOOR);
    const onDark = solveTone("#5a4500", ["#000000"], TEXT_FLOOR);
    expect(wcagContrast(onLight, "#ffffff")).toBeGreaterThanOrEqual(TEXT_FLOOR);
    expect(wcagContrast(onDark, "#000000")).toBeGreaterThanOrEqual(TEXT_FLOOR);
  });
});

describe("themeGradient", () => {
  it.each(cases)("$name: is the sweep the page paints, three strict #rrggbb stops", ({ theme }) => {
    const vars = resolveTheme(theme);
    const glow = themeGradient(theme);
    expect([glow.from, glow.via, glow.to]).toEqual([vars["--grad-from"], vars["--grad-via"], vars["--grad-to"]]);
    for (const stop of [glow.from, glow.via, glow.to]) expect(stop).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe("themeGlow", () => {
  const oklch = converter("oklch");
  const deltaE = differenceCiede2000();
  // The portfolio draws the glow at 30% at most, behind the window on its own ground.
  const atCap = (stop: string, ground: string) => formatHex(interpolate([ground, stop], "rgb")(0.3));
  const stops = (g: { from: string; via: string; to: string }) => [g.from, g.via, g.to];
  const groundOf = (theme: (typeof cases)[number]["theme"]) => theme.palette?.background ?? (theme.mode === "dark" ? ALPFA_DARK : ALPFA_LIGHT).background;

  it.each(cases)("$name: three strict #rrggbb stops, each its sweep stop's hue at a mid-tone", ({ theme }) => {
    const sweep = stops(themeGradient(theme));
    stops(themeGlow(theme)).forEach((stop, i) => {
      expect(stop).toMatch(/^#[0-9a-f]{6}$/);
      const lifted = oklch(stop)!;
      const source = oklch(sweep[i]!)!;
      expect(lifted.l).toBeCloseTo(0.6, 1);
      expect(lifted.c).toBeGreaterThanOrEqual(Math.min(source.c * 3.5, 0.15));
      if (source.c >= 0.015) expect(Math.abs((((lifted.h! - source.h!) % 360) + 540) % 360 - 180)).toBeLessThan(12);
    });
  });

  it.each(cases.filter((c) => c.theme.mode === "dark"))("$name: shows against its own dark ground at the portfolio's 30% cap", ({ theme }) => {
    const ground = groundOf(theme);
    for (const stop of stops(themeGlow(theme))) expect(deltaE(ground, atCap(stop, ground))).toBeGreaterThan(8);
  });
});
