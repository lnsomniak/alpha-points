import { useCallback, useEffect, useRef, useState } from "react";
import { type CopyKey, t } from "./copy";
import { VIEWER } from "./data/chapter";
import { isStill, startsSignedIn } from "./signin/sequence";
import { Dashboard } from "./screens/Dashboard";
import { Home } from "./screens/Home";
import { Leaderboard } from "./screens/Leaderboard";
import { SignIn } from "./screens/SignIn";
import { Transactions } from "./screens/Transactions";

type Route = "home" | "leaderboard" | "dashboard" | "transactions";

const TITLES: Record<Route, CopyKey> = {
  home: "titleHome",
  leaderboard: "titleLeaderboard",
  dashboard: "titleDashboard",
  transactions: "titleTransactions",
};

function routeFromHash(hash: string): Route {
  const name = hash.replace(/^#\/?/, "");
  return name === "" ? "home" : name in TITLES ? (name as Route) : "dashboard";
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function App() {
  const still = isStill(location.search, reducedMotion());
  const [signedIn, setSignedIn] = useState(() => startsSignedIn(location.search, reducedMotion()));
  const [route, setRoute] = useState<Route>(() => (location.hash ? routeFromHash(location.hash) : "dashboard"));
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash(location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (signedIn) document.title = t(TITLES[route]);
    window.scrollTo(0, 0);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Embedded, hasFocus() is false while the portfolio holds focus; taking it would cancel its hold-to-reset.
    if (document.hasFocus()) mainRef.current?.focus({ preventScroll: true });
  }, [route, signedIn]);

  const signIn = useCallback(() => {
    history.replaceState(null, "", `${location.pathname}${location.search}#/dashboard`);
    setRoute("dashboard");
    setSignedIn(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded focus:bg-accent focus:text-on-accent"
      >
        {t("skipToContent")}
      </button>
      <nav aria-label={t("navLabel")} className="bg-nav backdrop-blur-sm border-b border-line">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            {signedIn ? (
              <a href="#/" className="flex items-center gap-2">
                <span className="text-2xl" aria-hidden="true">
                  🏎️
                </span>
                <span className="text-xl font-bold">Alpfa Points</span>
              </a>
            ) : (
              <span className="flex items-center gap-2">
                <span className="text-2xl" aria-hidden="true">
                  🏎️
                </span>
                <span className="text-xl font-bold">Alpfa Points</span>
              </span>
            )}
            {signedIn ? (
              <div className="flex gap-6 items-center">
                <a href="#/leaderboard" aria-current={route === "leaderboard" ? "page" : undefined} className="hover:text-accent-ink transition">
                  {t("navLeaderboard")}
                </a>
                <a href="#/dashboard" aria-current={route === "dashboard" ? "page" : undefined} className="hover:text-accent-ink transition">
                  {t("navDashboard")}
                </a>
                <span className="text-muted" aria-hidden="true">
                  |
                </span>
                <span className="text-ink-soft">{VIEWER.firstName || VIEWER.username}</span>
                <button
                  type="button"
                  onClick={() => setSignedIn(false)}
                  className="bg-loss-mark text-on-loss hover:opacity-90 px-4 py-2 rounded transition"
                >
                  {t("navLogout")}
                </button>
              </div>
            ) : (
              <span className="bg-accent text-on-accent px-4 py-2 rounded font-semibold">{t("navLogin")}</span>
            )}
          </div>
        </div>
      </nav>
      <main id="main" ref={mainRef} tabIndex={-1} className="max-w-7xl w-full mx-auto px-4 py-6 flex-1 focus:outline-none">
        {!signedIn && <SignIn still={still} onSignedIn={signIn} />}
        {signedIn && route === "home" && <Home />}
        {signedIn && route === "leaderboard" && <Leaderboard />}
        {signedIn && route === "dashboard" && <Dashboard />}
        {signedIn && route === "transactions" && <Transactions />}
      </main>
      <footer className="bg-footer border-t border-line mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-muted">
          <p>
            <span aria-hidden="true">🏁 </span>Hispanic Business Student Association | University of Houston
          </p>
        </div>
      </footer>
    </div>
  );
}
