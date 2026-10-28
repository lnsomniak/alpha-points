import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function inLang(lang: "en" | "es") {
  vi.resetModules();
  localStorage.setItem("sh-lang", lang);
  return { ...(await import("./activity")), ...(await import("./data/dates")) };
}

async function screen(lang: "en" | "es", hash: string): Promise<string> {
  vi.resetModules();
  window.scrollTo = () => {};
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  localStorage.setItem("sh-lang", lang);
  history.replaceState(null, "", `/index.html?welcomed${hash}`);
  const { App } = await import("./App");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(<App />));
  const text = host.querySelector("main")?.textContent ?? "";
  act(() => root.unmount());
  host.remove();
  return text;
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("activity words", () => {
  it("names every reason and event in Spanish, with the article each event takes", async () => {
    const { reasonText, eventName, formatMonthDay, formatMonthDayYear } = await inLang("es");
    expect(reasonText({ kind: "attended", event: { kind: "meeting", n: 13 } })).toBe("Asistió a la Reunión General 13");
    expect(reasonText({ kind: "attended", event: { kind: "special", id: "welcome" } })).toBe("Asistió al Inicio de la Semana de Bienvenida");
    expect(reasonText({ kind: "attended", event: { kind: "special", id: "olympics" } })).toBe("Asistió a las Olimpiadas de Familia");
    expect(reasonText({ kind: "attended", event: { kind: "special", id: "alumni" } })).toBe("Asistió a la Noche de Networking con Exalumnos");
    expect(reasonText({ kind: "familiaEvent", id: "study" })).toBe("Asistió a la noche de estudio de Familia");
    expect(reasonText({ kind: "noShow" })).toBe("No asistió tras confirmar");
    expect(reasonText({ kind: "ledWorkshop" })).toBe("Dirigió el Taller de Currículum");
    expect(eventName({ kind: "familia", id: "dinner", familiaId: 3 })).toBe("Cena de Familia Mercedes");
    expect(eventName({ kind: "special", id: "career" })).toBe("Noche de Panel de Carreras");
    expect([formatMonthDay("2026-04-21"), formatMonthDayYear("2026-04-21"), formatMonthDay("2026-09-07")]).toEqual(["21 abr", "21 abr 2026", "07 sept"]);
  });

  it("keeps the English the seed always showed", async () => {
    const { reasonText, eventName, formatMonthDay, formatMonthDayYear } = await inLang("en");
    expect(reasonText({ kind: "attended", event: { kind: "meeting", n: 13 } })).toBe("Attended General Meeting 13");
    expect(eventName({ kind: "familia", id: "dinner", familiaId: 3 })).toBe("Familia Mercedes Dinner");
    expect([formatMonthDay("2026-04-21"), formatMonthDayYear("2026-04-21")]).toEqual(["Apr 21", "Apr 21, 2026"]);
  });
});

describe("leaderboard, transactions and home in Spanish", () => {
  it("leaderboard", async () => {
    const text = await screen("es", "#/leaderboard");
    for (const s of ["🏆 Clasificación", "Clasificación individual", "(Usted)", "🏁 Gran Premio de Familias", "miembros"]) expect(text, s).toContain(s);
  });

  it("transactions", async () => {
    const text = await screen("es", "#/transactions");
    for (const s of ["📊 Mi historial de puntos", "← Volver al panel", "Fecha", "Motivo", "Categoría", "Registrado por", "Puntos", "Total: 245 puntos", "Asistió a la Reunión General 13", "21 abr 2026"]) {
      expect(text, s).toContain(s);
    }
  });

  it("home", async () => {
    const text = await screen("es", "#/");
    for (const s of ["Sume puntos. Corra con su Familia. Suba al podio.", "Miembros activos", "Puntos totales", "Familias", "🏆 Los mejores", "Ver la clasificación completa →", "🏁 Gran Premio de Familias", "miembros)"]) {
      expect(text, s).toContain(s);
    }
  });

  it("says 1 member, not 1 members, in English", async () => {
    vi.resetModules();
    localStorage.setItem("sh-lang", "en");
    const { tp } = await import("./copy");
    expect([tp("members", 1), tp("members", 12), tp("membersParen", 1), tp("pointsCount", 1)]).toEqual(["1 member", "12 members", "(1 member)", "1 point"]);
  });
});
