import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  window.scrollTo = () => {};
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  history.replaceState(null, "", "/index.html?welcomed#/dashboard");
  vi.resetModules();
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
});

async function dashboardIn(lang: "en" | "es"): Promise<string> {
  localStorage.setItem("sh-lang", lang);
  const { App } = await import("../App");
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<App />));
  return host.querySelector("main")?.textContent ?? "";
}

const streakLabels = () => [...host.querySelectorAll("[role=group] [role=img]")].map((w) => w.getAttribute("aria-label") ?? "");

describe("dashboard", () => {
  it("speaks Spanish, with every slot filled where Spanish puts it", async () => {
    const text = await dashboardIn("es");
    expect(host.querySelector("h1")?.textContent).toBe("¡Qué gusto verle otra vez, Daniela! 🏎️");
    for (const s of [
      "Al volante por Familia Mercedes",
      "Rol:",
      "Racha de actividad",
      "Este semestre:",
      "🔥 5 semanas activas",
      "Hace 16 semanas",
      "Ahora",
      "Puntos totales",
      "Su posición",
      "Oro",
      "Puntos de la Familia",
      "Rumbo a 🏆 Leyenda",
      "Faltan 255 pts",
      "📊 Historial de actividad",
      "• Registrado por",
      "Asistencia a eventos",
      "Ver mi historial completo →",
      "Los mejores de su Familia:",
      "(Usted)",
      "Total de la Familia:",
      "🏆 Cómo ganar puntos",
      "Así puede ganar puntos:",
      "📅 Asistencia",
      "Asistir a la Reunión General",
      "Llegar y registrarse en las reuniones generales",
      "Ayudar en la mesa informativa",
      "Máx. 4 por semestre",
      "¿Preguntas? ¡Consulte a su Big o a la directiva!",
    ]) expect(text, s).toContain(s);
    expect(host.querySelector("[role=group]")?.getAttribute("aria-label")).toBe("Actividad de las últimas 16 semanas");
    expect(streakLabels().some((l) => l.endsWith(": Sin actividad"))).toBe(true);
    expect(streakLabels().some((l) => /: \+\d+ pts$/.test(l))).toBe(true);
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it("keeps the original English, built from the same templates", async () => {
    const text = await dashboardIn("en");
    expect(host.querySelector("h1")?.textContent).toBe("Welcome back, Daniela! 🏎️");
    for (const s of ["Racing for Familia Mercedes", "🔥 5 weeks active", "Gold", "Progress to 🏆 Legend", "255 pts to go", "• Added by", "(You)", "🏆 Points Rubric", "Max 4/semester", "Help at Tabling"]) {
      expect(text, s).toContain(s);
    }
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it("picks the one or other form by the count", async () => {
    localStorage.setItem("sh-lang", "es");
    const es = await import("../copy");
    expect([es.tp("streakActive", 1), es.tp("streakActive", 2)]).toEqual(["🔥 1 semana activa", "🔥 2 semanas activas"]);
    vi.resetModules();
    localStorage.setItem("sh-lang", "en");
    const en = await import("../copy");
    expect([en.tp("streakActive", 1), en.tp("streakActive", 5)]).toEqual(["🔥 1 week active", "🔥 5 weeks active"]);
  });
});
