import { afterEach, describe, expect, it, vi } from "vitest";
import { readLang } from "./lang";

function browserLanguage(value: string) {
  vi.spyOn(navigator, "language", "get").mockReturnValue(value);
}

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("readLang", () => {
  it("uses the saved sh-lang over the browser language", () => {
    localStorage.setItem("sh-lang", "es");
    browserLanguage("en-US");
    expect(readLang()).toBe("es");
    localStorage.setItem("sh-lang", "en");
    browserLanguage("es-ES");
    expect(readLang()).toBe("en");
  });

  it("uses Spanish when the browser language starts with es", () => {
    browserLanguage("es-MX");
    expect(readLang()).toBe("es");
  });

  it("uses English otherwise", () => {
    browserLanguage("fr-FR");
    expect(readLang()).toBe("en");
  });

  it("ignores a saved value that is not en or es", () => {
    localStorage.setItem("sh-lang", "fr");
    browserLanguage("en-US");
    expect(readLang()).toBe("en");
  });

  it("falls back to the browser language when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    browserLanguage("es-AR");
    expect(readLang()).toBe("es");
  });

  it("never writes sh-lang", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    browserLanguage("es-ES");
    readLang();
    expect(localStorage.getItem("sh-lang")).toBeNull();
    expect(setItem).not.toHaveBeenCalled();
  });
});

describe("t", () => {
  it("returns each label in the page's language", async () => {
    localStorage.setItem("sh-lang", "es");
    const es = await import("../copy");
    expect(es.t("demoNote")).toBe("Demo: No se preocupe, nada se manda.");
    expect(es.t("skipToContent")).toBe(es.COPY.skipToContent.es);

    vi.resetModules();
    localStorage.setItem("sh-lang", "en");
    const en = await import("../copy");
    expect(en.t("demoNote")).toBe("Demo: This'll take care of itself");
  });
});
