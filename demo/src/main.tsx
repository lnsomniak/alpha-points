import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { LANG } from "./copy";
import { sendAmbient, startBridge } from "./host/bridge";
import { followOsWhileUnsaved, initialTheme, type ThemeState } from "./host/theme";
import { applyTheme } from "./theme/apply";
import { themeGlow } from "./theme/solve";
import "./styles.css";

const embedded = window.parent !== window;
document.documentElement.lang = LANG;

let shown: ThemeState = { mode: initialTheme(), palette: null };

function paint(theme: ThemeState): void {
  shown = theme;
  applyTheme(theme);
  document.documentElement.classList.add("themed");
  sendAmbient(themeGlow(theme));
}

// First paint matches the saved theme. Embedded, the page stays hidden until the
// portfolio's first theme arrives, or shows its own guess if none ever does.
applyTheme(shown);
if (!embedded) document.documentElement.classList.add("themed");
const fallback = embedded ? window.setTimeout(() => document.documentElement.classList.add("themed"), 1500) : 0;

function Root() {
  const [resets, setResets] = useState(0);
  useEffect(() => {
    const stopBridge = startBridge({
      onTheme: (theme) => {
        window.clearTimeout(fallback);
        paint(theme);
      },
      onReset: () => {
        history.replaceState(null, "", location.pathname + location.search);
        setResets((n) => n + 1);
      },
    });
    sendAmbient(themeGlow(shown));
    const stopOs = followOsWhileUnsaved((mode) => paint({ mode, palette: null }));
    return () => {
      stopBridge();
      stopOs();
    };
  }, []);
  useEffect(() => {
    if (resets > 0) sendAmbient(themeGlow(shown));
  }, [resets]);
  return <App key={resets} />;
}

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root");

createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
