import type { Gradient } from "../theme/solve";
import { isThemeMode, readPalette, type ThemeState } from "./theme";

const PORTFOLIO = "sh-portfolio";
const SELF = "alpfa-demo";

export type ParentMessage = ({ type: "theme" } & ThemeState) | { type: "reset" };

/**
 * Accepts a message only from the portfolio page that embeds this one. A theme
 * message's palette is optional; a malformed one is dropped and the mode stands.
 */
export function readParentMessage(event: MessageEvent, parent: Window): ParentMessage | null {
  if (event.origin !== location.origin) return null;
  if (event.source !== parent) return null;
  const data: unknown = event.data;
  if (typeof data !== "object" || data === null) return null;
  const message = data as { source?: unknown; type?: unknown; mode?: unknown; palette?: unknown };
  if (message.source !== PORTFOLIO) return null;
  if (message.type === "reset") return { type: "reset" };
  if (message.type === "theme" && isThemeMode(message.mode)) {
    return { type: "theme", mode: message.mode, palette: readPalette(message.palette) };
  }
  return null;
}

interface Handlers {
  onTheme: (theme: ThemeState) => void;
  onReset: () => void;
}

/** Listens for the portfolio's messages, then tells the parent the page has mounted. */
export function startBridge({ onTheme, onReset }: Handlers): () => void {
  const listener = (event: MessageEvent) => {
    const message = readParentMessage(event, window.parent);
    if (message?.type === "theme") onTheme({ mode: message.mode, palette: message.palette });
    if (message?.type === "reset") {
      onReset();
      window.parent.postMessage({ source: SELF, type: "reset", ok: true }, location.origin);
    }
  };
  window.addEventListener("message", listener);
  if (window.parent !== window) {
    window.parent.postMessage({ source: SELF, type: "ready" }, location.origin);
  }
  return () => window.removeEventListener("message", listener);
}

/**
 * Tells the portfolio which colours ALPFA is showing, for its ambient glow. Sent
 * after every paint in both modes; the portfolio alone decides whether it shows.
 */
export function sendAmbient(glow: Gradient, parent: Window = window.parent): void {
  if (parent === window) return;
  parent.postMessage({ source: SELF, type: "ambient", glow: { from: glow.from, via: glow.via, to: glow.to } }, location.origin);
}
