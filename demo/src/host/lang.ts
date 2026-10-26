export type Lang = "en" | "es";

/** The portfolio's saved language, else the browser's. Read only: `sh-lang` belongs to the portfolio. */
export function readLang(): Lang {
  try {
    const stored = localStorage.getItem("sh-lang");
    if (stored === "en" || stored === "es") return stored;
  } catch {
    // Storage can be blocked; fall through to the browser language.
  }
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}
