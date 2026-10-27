import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  window.scrollTo = () => {};
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  history.replaceState(null, "", "/index.html?welcomed");
  localStorage.setItem("sh-lang", "es");
  vi.resetModules();
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
});

const go = (hash: string) =>
  act(() => {
    location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });

describe("shell in Spanish", () => {
  it("names the nav, its links and every tab title in the visitor's language", async () => {
    const { App } = await import("./App");
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    act(() => root.render(<App />));

    const nav = host.querySelector("nav");
    expect(nav?.getAttribute("aria-label")).toBe("Principal");
    const links = [...(nav?.querySelectorAll("a[aria-current], a[href='#/leaderboard'], a[href='#/dashboard']") ?? [])].map((a) => a.textContent?.trim());
    expect(links).toEqual(["Clasificación", "Panel"]);
    expect(host.textContent).toContain("Saltar al contenido principal");
    expect(document.title).toBe("Panel | HBSA");

    go("#/leaderboard");
    expect(document.title).toBe("Clasificación | HBSA");
    go("#/transactions");
    expect(document.title).toBe("Mi historial de puntos | HBSA");
    go("#/");
    expect(document.title).toBe("Inicio | HBSA");

    const logout = [...host.querySelectorAll("nav button")].find((b) => b.textContent === "Cerrar sesión");
    expect(logout).toBeDefined();
    act(() => (logout as HTMLButtonElement).click());
    expect(nav?.textContent).toContain("Iniciar sesión");
  });
});
