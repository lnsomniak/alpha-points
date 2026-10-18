import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { startBridge } from "./host/bridge";
import { followOsWhileUnsaved, initialTheme, type ThemeState } from "./host/theme";
import { applyTheme } from "./theme/apply";
import "./styles.css";

const embedded = window.parent !== window;

function paint(theme: ThemeState): void {
  applyTheme(theme);
  document.documentElement.classList.add("themed");
}

// First paint matches the saved theme. Embedded, the page stays hidden until the
// portfolio's first theme arrives, or shows its own guess if none ever does.
applyTheme({ mode: initialTheme(), palette: null });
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
    const stopOs = followOsWhileUnsaved((mode) => paint({ mode, palette: null }));
    return () => {
      stopBridge();
      stopOs();
    };
  }, []);
  return <App key={resets} />;
}

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root");

createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
