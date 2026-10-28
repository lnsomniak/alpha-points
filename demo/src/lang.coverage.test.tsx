import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FAMILIAS, MEMBERS } from "./data/seed";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Words Sergio kept the same in Spanish: the brand and handle, the official footer, Big/Little, and words Spanish shares. */
const SHARED_BY_DECISION = new Set([
  "Alpfa", "Points", "HBSA", "@HBSA",
  "Hispanic", "Business", "Student", "Association", "University", "of", "Houston",
  "Big", "Bigs", "Little", "Littles",
  "Demo", "Familia", "Familias", "General", "Panel", "Social", "Total", "a", "etc", "pts",
]);

const NAMES = new Set([...MEMBERS, ...FAMILIAS].flatMap((x) => ("firstName" in x ? `${x.firstName} ${x.lastName}` : x.name).split(" ")));

async function wordsOf(lang: "en" | "es", url: string): Promise<Set<string>> {
  vi.resetModules();
  window.scrollTo = () => {};
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  localStorage.setItem("sh-lang", lang);
  history.replaceState(null, "", url);
  const { App } = await import("./App");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(<App />));
  const parts: string[] = [document.title];
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? "");
  for (const el of host.querySelectorAll("[aria-label], [placeholder]")) parts.push(el.getAttribute("aria-label") ?? "", el.getAttribute("placeholder") ?? "");
  act(() => root.unmount());
  host.remove();
  return new Set(parts.join(" ").match(/[A-Za-zÀ-ÿ@]+/g) ?? []);
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("Spanish coverage", () => {
  it.each([
    ["login", "/index.html"],
    ["home", "/index.html?welcomed#/"],
    ["leaderboard", "/index.html?welcomed#/leaderboard"],
    ["dashboard", "/index.html?welcomed#/dashboard"],
    ["transactions", "/index.html?welcomed#/transactions"],
  ])("leaves no English word on %s beyond names and the kept terms", async (_screen, url) => {
    const en = await wordsOf("en", url);
    const es = await wordsOf("es", url);
    const leftover = [...es].filter((w) => en.has(w) && !NAMES.has(w) && !SHARED_BY_DECISION.has(w));
    expect(leftover).toEqual([]);
  });
});
