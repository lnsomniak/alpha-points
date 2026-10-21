import { afterEach, describe, expect, it, vi } from "vitest";
import { readParentMessage, sendAmbient, startBridge } from "./bridge";
import { readPalette } from "./theme";

const parent = {} as Window;
const stranger = {} as Window;

function message(init: { origin?: string; source?: Window | null; data?: unknown }): MessageEvent {
  return {
    origin: init.origin ?? location.origin,
    source: init.source === undefined ? parent : init.source,
    data: init.data,
  } as MessageEvent;
}

const slate = {
  background: "#1e2530",
  surface: "#232c39",
  line: "#333941",
  ink: "#f2ecd8",
  muted: "#888984",
  accent: "#c4543a",
};
const good = { source: "sh-portfolio", type: "theme", mode: "dark" };
const spread = { ...good, themeId: "slate", name: "Slate", palette: slate };
const reset = { source: "sh-portfolio", type: "reset" };

describe("readParentMessage", () => {
  it("accepts a theme message from the parent on the same origin", () => {
    expect(readParentMessage(message({ data: good }), parent)).toEqual({ type: "theme", mode: "dark", palette: null });
  });

  it("carries a spread theme's palette and drops its id and name", () => {
    expect(readParentMessage(message({ data: spread }), parent)).toEqual({ type: "theme", mode: "dark", palette: slate });
  });

  it("keeps the mode when the palette is malformed", () => {
    const bad = { ...spread, palette: { ...slate, accent: "red" } };
    expect(readParentMessage(message({ data: bad }), parent)).toEqual({ type: "theme", mode: "dark", palette: null });
  });

  it("accepts a reset message from the parent on the same origin", () => {
    expect(readParentMessage(message({ data: reset }), parent)).toEqual({ type: "reset" });
  });

  it("refuses another origin", () => {
    expect(readParentMessage(message({ origin: "https://evil.example", data: spread }), parent)).toBeNull();
    expect(readParentMessage(message({ origin: "https://evil.example", data: reset }), parent)).toBeNull();
  });

  it("refuses a sender that is not the parent window", () => {
    expect(readParentMessage(message({ source: stranger, data: spread }), parent)).toBeNull();
    expect(readParentMessage(message({ source: stranger, data: reset }), parent)).toBeNull();
  });

  it("refuses a message with the wrong source tag", () => {
    expect(readParentMessage(message({ data: { ...spread, source: "other" } }), parent)).toBeNull();
    expect(readParentMessage(message({ data: { ...reset, source: "other" } }), parent)).toBeNull();
  });

  it("refuses a mode that is not light or dark", () => {
    expect(readParentMessage(message({ data: { ...spread, mode: "sepia" } }), parent)).toBeNull();
  });

  it("refuses data that is not an object", () => {
    expect(readParentMessage(message({ data: "dark" }), parent)).toBeNull();
    expect(readParentMessage(message({ data: null }), parent)).toBeNull();
  });
});

describe("readPalette", () => {
  it("accepts six hex roles and lowercases them", () => {
    expect(readPalette({ ...slate, ink: "#F2ECD8" })).toEqual(slate);
  });

  it("refuses a missing role", () => {
    const { muted: _muted, ...five } = slate;
    expect(readPalette(five)).toBeNull();
  });

  it("refuses short, alpha or named colours", () => {
    expect(readPalette({ ...slate, line: "#333" })).toBeNull();
    expect(readPalette({ ...slate, line: "#33394180" })).toBeNull();
    expect(readPalette({ ...slate, line: "grey" })).toBeNull();
    expect(readPalette({ ...slate, line: 0x333941 })).toBeNull();
  });

  it("refuses a CSS injection in a role", () => {
    expect(readPalette({ ...slate, accent: "#c4543a; background: url(x)" })).toBeNull();
  });

  it("keeps only the six roles", () => {
    expect(readPalette({ ...slate, extra: "#000000" })).toEqual(slate);
  });
});

describe("startBridge", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resets on the parent's request and replies ok to the same origin", () => {
    const post = vi.spyOn(window, "postMessage").mockImplementation(() => {});
    const onReset = vi.fn();
    const stop = startBridge({ onTheme: vi.fn(), onReset });
    window.dispatchEvent(new MessageEvent("message", { origin: location.origin, source: window, data: reset }));
    stop();
    expect(onReset).toHaveBeenCalledOnce();
    expect(post).toHaveBeenCalledWith({ source: "alpfa-demo", type: "reset", ok: true }, location.origin);
  });

  it("hands a spread palette to the theme handler", () => {
    const onTheme = vi.fn();
    const stop = startBridge({ onTheme, onReset: vi.fn() });
    window.dispatchEvent(new MessageEvent("message", { origin: location.origin, source: window, data: spread }));
    stop();
    expect(onTheme).toHaveBeenCalledWith({ mode: "dark", palette: slate });
  });

  it("ignores a reset from another origin", () => {
    const post = vi.spyOn(window, "postMessage").mockImplementation(() => {});
    const onReset = vi.fn();
    const stop = startBridge({ onTheme: vi.fn(), onReset });
    window.dispatchEvent(new MessageEvent("message", { origin: "https://evil.example", source: window, data: reset }));
    stop();
    expect(onReset).not.toHaveBeenCalled();
    expect(post).not.toHaveBeenCalled();
  });
});

describe("sendAmbient", () => {
  const glow = { from: "#1a1a2e", via: "#16213e", to: "#0f3460" };

  it("posts the three stops to the embedding page on the same origin", () => {
    const post = vi.fn();
    sendAmbient({ ...glow, extra: "#000000" } as typeof glow, { postMessage: post } as unknown as Window);
    expect(post).toHaveBeenCalledExactlyOnceWith({ source: "alpfa-demo", type: "ambient", glow }, location.origin);
  });

  it("posts nothing when the page is opened on its own", () => {
    const post = vi.spyOn(window, "postMessage").mockImplementation(() => {});
    sendAmbient(glow, window);
    expect(post).not.toHaveBeenCalled();
    post.mockRestore();
  });
});
