import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { changePoints } from "../signin/sequence";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers();
  window.scrollTo = () => {};
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  history.replaceState(null, "", "/index.html");
  localStorage.setItem("sh-lang", "es");
  vi.resetModules();
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("sign-in in Spanish", () => {
  it("shows the login and Duo screens in the visitor's language", async () => {
    const { App } = await import("../App");
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    act(() => root.render(<App />));

    const text = () => host.textContent ?? "";
    expect(document.title).toBe("Iniciar sesión | HBSA");
    expect(host.querySelector("label[for=username]")?.textContent?.trim()).toBe("Usuario");
    expect(host.querySelector("label[for=password]")?.textContent?.trim()).toBe("Contraseña");
    expect(host.querySelector<HTMLInputElement>("#username")?.placeholder).toBe("Escriba su usuario");
    expect(host.querySelector<HTMLInputElement>("#password")?.placeholder).toBe("Escriba su contraseña");
    expect(host.querySelector("h1")?.textContent).toBe("¡Qué gusto verle otra vez, piloto!");
    expect([...host.querySelectorAll("button")].some((b) => b.textContent === "🏁 Encienda el motor")).toBe(true);
    expect(text()).toContain("Inicie sesión para entrar a su panel de Alpfa Points");
    expect(text()).toContain("¡Contacte a la directiva de HBSA para unirse!");
    expect(text()).toContain("Demo: No se preocupe, nada se manda.");

    let now = 0;
    for (const point of changePoints(6).slice(0, 18)) {
      act(() => vi.advanceTimersByTime(point - now));
      now = point;
    }
    expect(document.title).toBe("Autenticación de dos factores | HBSA");
    expect(host.querySelector("h1")?.textContent).toBe("Autenticación de dos factores");
    expect(text()).toContain("Verifique su identidad con Duo");
    expect(host.querySelector("[role=status]")?.textContent).toBe("Enviando una notificación push de Duo a su teléfono…");
    expect(text()).toContain("iPhone terminado en ••42");
  });
});
