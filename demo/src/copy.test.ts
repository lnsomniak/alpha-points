import { describe, expect, it } from "vitest";
import { COPY } from "./copy";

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

  it("marks every sign-in and shell label final", () => {
    const open = Object.entries(COPY).filter(([, l]) => "placeholder" in l).map(([k]) => k);
    expect(open).toEqual(["streakWeeks"]);
  });
});
