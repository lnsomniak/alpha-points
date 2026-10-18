import { useEffect, useState } from "react";
import { VIEWER } from "./data/chapter";
import { Dashboard } from "./screens/Dashboard";
import { Home } from "./screens/Home";
import { Leaderboard } from "./screens/Leaderboard";
import { Transactions } from "./screens/Transactions";

type Route = "home" | "leaderboard" | "dashboard" | "transactions";

const TITLES: Record<Route, string> = {
  home: "Home",
  leaderboard: "Leaderboard",
  dashboard: "Dashboard",
  transactions: "My Transactions",
};

function routeFromHash(hash: string): Route {
  const name = hash.replace(/^#\/?/, "");
  return name === "" ? "home" : name in TITLES ? (name as Route) : "dashboard";
}

export function App() {
  const [route, setRoute] = useState<Route>(() => (location.hash ? routeFromHash(location.hash) : "dashboard"));

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash(location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.title = `${TITLES[route]} | HBSA`;
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-nav backdrop-blur-sm border-b border-line">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <a href="#/" className="flex items-center gap-2">
              <span className="text-2xl">🏎️</span>
              <span className="text-xl font-bold">Alpfa Points</span>
            </a>
            <div className="flex gap-6 items-center">
              <a href="#/leaderboard" className="hover:text-accent transition">
                Leaderboard
              </a>
              <a href="#/dashboard" className="hover:text-accent transition">
                Dashboard
              </a>
              <span className="text-muted">|</span>
              <span className="text-ink-soft">{VIEWER.firstName || VIEWER.username}</span>
              <button type="button" className="bg-loss-mark text-on-loss hover:opacity-90 px-4 py-2 rounded transition">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl w-full mx-auto px-4 py-8 flex-1">
        {route === "home" && <Home />}
        {route === "leaderboard" && <Leaderboard />}
        {route === "dashboard" && <Dashboard />}
        {route === "transactions" && <Transactions />}
      </main>
      <footer className="bg-footer border-t border-line mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-muted">
          <p>🏁 Hispanic Business Student Association | University of Houston</p>
        </div>
      </footer>
    </div>
  );
}
