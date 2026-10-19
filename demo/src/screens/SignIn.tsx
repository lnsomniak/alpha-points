import { useEffect, useState } from "react";
import { t } from "../copy";
import { VIEWER } from "../data/chapter";
import { type Frame, frameAt, nextChangeAfter, settledLogin } from "../signin/sequence";

const USERNAME = VIEWER.username;

function useFrame(play: boolean): Frame {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (!play) return;
    const next = nextChangeAfter(ms, USERNAME.length);
    if (next === null) return;
    const id = window.setTimeout(() => setMs(next), next - ms);
    return () => window.clearTimeout(id);
  }, [play, ms]);
  return play ? frameAt(ms, USERNAME.length) : settledLogin(USERNAME.length);
}

const field =
  "w-full px-4 py-3 bg-raised border border-line rounded-lg text-ink placeholder:text-muted cursor-default";

/**
 * The login and Duo screens acted out. There is no form, nothing is submitted
 * and no Duo script loads: the fields are read-only and fill themselves.
 */
export function SignIn({ still, onSignedIn }: { still: boolean; onSignedIn: () => void }) {
  const frame = useFrame(!still);

  useEffect(() => {
    if (frame.stage === "signed-in") onSignedIn();
  }, [frame.stage, onSignedIn]);

  const onLogin = frame.stage === "login";
  useEffect(() => {
    document.title = onLogin ? "Login | HBSA" : "Two-Factor Authentication | HBSA";
  }, [onLogin]);

  return frame.stage === "login" ? <Login frame={frame} onContinue={onSignedIn} /> : <Duo approved={frame.stage !== "duo-sent"} />;
}

function Login({ frame, onContinue }: { frame: Frame; onContinue: () => void }) {
  return (
    <div className="max-w-md mx-auto mt-6">
      <div className="bg-surface rounded-xl p-8 border border-line">
        <div className="text-center mb-6">
          <span className="text-5xl" aria-hidden="true">
            🏎️
          </span>
          <h1 className="text-2xl font-bold mt-4">Welcome Back, Racer</h1>
          <p className="text-muted">Login to access your Alpfa Points dashboard</p>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="username" className="block text-sm font-medium mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              readOnly
              autoComplete="off"
              aria-describedby="demo-note"
              value={USERNAME.slice(0, frame.typedUser)}
              placeholder="Enter your username"
              className={field}
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              readOnly
              autoComplete="off"
              aria-describedby="demo-note"
              value={"•".repeat(frame.typedMask)}
              placeholder="Enter your password"
              className={field}
            />
          </div>
          <button
            type="button"
            onClick={onContinue}
            className={`w-full bg-accent text-on-accent py-3 rounded-lg font-bold transition ${frame.pressed ? "opacity-80 scale-[0.98]" : "hover:opacity-90"}`}
          >
            <span aria-hidden="true">🏁 </span>Start Your Engine
          </button>
          <p id="demo-note" className="text-xs text-muted text-center">
            {t("demoNote")}
          </p>
        </div>

        <div className="mt-6 pt-5 border-t border-line text-center text-sm text-muted">
          <p>Not a member yet? Contact an HBSA officer to join!</p>
        </div>
      </div>
    </div>
  );
}

function Duo({ approved }: { approved: boolean }) {
  return (
    <div className="max-w-md mx-auto mt-6">
      <div className="bg-surface rounded-xl p-8 border border-line">
        <div className="text-center mb-6">
          <span className="text-5xl" aria-hidden="true">
            🔐
          </span>
          <h1 className="text-2xl font-bold mt-4">Two-Factor Authentication</h1>
          <p className="text-muted mt-2">Verify your identity with Duo</p>
        </div>
        <div className="bg-raised border border-line rounded-lg p-6 text-center space-y-3">
          <div
            aria-hidden="true"
            className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center text-2xl ${approved ? "border-4 border-gain-mark text-gain" : "border-4 border-line border-t-accent animate-spin"}`}
          >
            {approved ? "✓" : ""}
          </div>
          <p role="status" className={approved ? "text-gain font-semibold" : "text-ink"}>
            {approved ? t("duoApproved") : t("duoSending")}
          </p>
          <p className="text-sm text-muted">{t("duoDevice")}</p>
        </div>
        <p className="mt-4 text-xs text-muted text-center">{t("demoNote")}</p>
      </div>
    </div>
  );
}
