import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { changePoints } from "./signin/sequence";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

function mount(search = "", reducedMotion = false) {
  history.replaceState(null, "", `/index.html${search}`);
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: reducedMotion && q.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<App />));
}

const heading = () => host.querySelector("h1")?.textContent ?? "";
const button = (name: string) => [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(name));
// Each timer is scheduled by the render the previous one caused, so time moves one change at a time.
function advanceTo(ms: number) {
  let now = 0;
  for (const point of changePoints(6).filter((p) => p <= ms)) {
    act(() => vi.advanceTimersByTime(point - now));
    now = point;
  }
}
const runSequence = () => advanceTo(changePoints(6).at(-1)!);

beforeEach(() => {
  vi.useFakeTimers();
  window.scrollTo = () => {};
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("App sign-in", () => {
  it("plays login, then Duo, then lands on the dashboard", () => {
    mount();
    expect(heading()).toBe("Welcome Back, Racer");
    expect(host.querySelector("form")).toBeNull();
    advanceTo(changePoints(6)[17]!);
    expect(heading()).toBe("Two-Factor Authentication");
    runSequence();
    expect(heading()).toContain("Welcome back, Daniela");
  });

  it("skips to the dashboard with ?welcomed, ?still and reduced motion", () => {
    for (const [search, reduced] of [["?welcomed", false], ["?still", false], ["", true]] as const) {
      mount(search, reduced);
      expect(heading(), search || "reduced motion").toContain("Welcome back, Daniela");
      act(() => root.unmount());
      host.remove();
    }
    mount("?welcomed");
  });

  it("Logout replays the sequence, and under ?still shows a filled login that waits", () => {
    mount("?welcomed");
    act(() => button("Logout")!.click());
    expect(heading()).toBe("Welcome Back, Racer");
    runSequence();
    expect(heading()).toContain("Welcome back, Daniela");

    act(() => root.unmount());
    host.remove();
    mount("?still");
    act(() => button("Logout")!.click());
    runSequence();
    expect(heading()).toBe("Welcome Back, Racer");
    expect((host.querySelector("#username") as HTMLInputElement).value).toBe("dreyes");
    act(() => button("Start Your Engine")!.click());
    expect(heading()).toContain("Welcome back, Daniela");
  });

  it("puts the skip control first in tab order and moves focus into main on sign-in", () => {
    vi.spyOn(document, "hasFocus").mockReturnValue(true);
    mount();
    const focusable = host.querySelectorAll<HTMLElement>("a[href], button, input, [tabindex='0']");
    expect(focusable[0]!.textContent).toBe("Skip to main content");
    runSequence();
    expect(document.activeElement).toBe(host.querySelector("main"));
  });

  it("never takes focus from the portfolio: no focus move while the frame lacks it", () => {
    const hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    (document.activeElement as HTMLElement | null)?.blur();
    mount();
    runSequence();
    expect(heading()).toContain("Welcome back, Daniela");
    expect(document.activeElement).toBe(document.body);
    act(() => {
      location.hash = "#/leaderboard";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(heading()).not.toContain("Welcome back, Daniela");
    expect(document.activeElement).toBe(document.body);

    hasFocus.mockReturnValue(true);
    act(() => {
      location.hash = "#/dashboard";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(document.activeElement).toBe(host.querySelector("main"));
  });
});
