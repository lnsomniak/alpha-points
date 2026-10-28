import { describe, expect, it } from "vitest";
import { COPY, PLURALS, fillText } from "./copy";

describe("COPY", () => {
  it("gives every label words in both languages", () => {
    for (const [key, { en, es }] of Object.entries(COPY)) {
      expect(en.trim(), key).not.toBe("");
      expect(es.trim(), key).not.toBe("");
    }
  });

  it("keeps the approved sign-in Spanish verbatim", () => {
    expect(COPY.demoNote.es).toBe("Demo: No se preocupe, nada se manda.");
    expect(COPY.duoSending.es).toBe("Enviando una notificación push de Duo a su teléfono…");
    expect(COPY.loginJoin.es).toBe("¿Aún no es miembro? ¡Contacte a la directiva de HBSA para unirse!");
    expect(COPY.loginHeading.es).toBe("¡Qué gusto verle otra vez, piloto!");
    expect(COPY.loginStart.es).toBe("Encienda el motor");
  });

  it("carries the count slot in every plural form", () => {
    for (const lang of ["en", "es"] as const) {
      expect(PLURALS.streakActive[lang].one).toContain("{n}");
      expect(PLURALS.streakActive[lang].other).toContain("{n}");
    }
  });
});

describe("fillText", () => {
  it("fills named slots anywhere in the template and leaves an unknown slot visible", () => {
    expect(fillText("Faltan {n} pts", { n: 255 })).toBe("Faltan 255 pts");
    expect(fillText("Rumbo a {emoji} {milestone}", { emoji: "🏆", milestone: "Leyenda" })).toBe("Rumbo a 🏆 Leyenda");
    expect(fillText("{n} pts", {})).toBe("{n} pts");
  });
});
