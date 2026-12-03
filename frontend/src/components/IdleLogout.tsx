import { useContext, useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { AuthContext } from "@/hooks/useAuth";
import { Button } from "@/components/Button";
import { IDLE_LOGOUT_MINUTES, IDLE_WARNING_SECONDS, idleHeld, lastActivity, markActive } from "@/lib/idle";
import { tr } from "@/i18n/tr";

const EVENTS = ["mousemove", "mousedown", "keydown", "touchstart", "wheel", "scroll"] as const;

// Logs a signed-in person out after their organization's idle minutes (or
// IDLE_LOGOUT_MINUTES) with no activity, with a one-minute warning first
// (owner, 30 Nov 2026). While they are active it pings the server at most
// every 2 minutes, so the server's own idle check sees the same activity.
export function IdleLogout() {
  const auth = useContext(AuthContext);
  const signedIn = !!auth?.user;
  const minutes = auth?.user?.idleMinutes && auth.user.idleMinutes > 0 ? auth.user.idleMinutes : IDLE_LOGOUT_MINUTES;
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const loggingOut = useRef(false);

  useEffect(() => {
    if (!signedIn) return;
    markActive();
    let lastMark = 0;
    let lastPing = Date.now();
    // Throttled: storage is written at most every 5 seconds.
    const onActivity = () => {
      const now = Date.now();
      if (now - lastMark > 5_000) {
        lastMark = now;
        markActive(now);
      }
      if (now - lastPing > 120_000) {
        lastPing = now;
        fetch("/api/auth/ping", { method: "POST", credentials: "include" }).catch(() => {});
      }
    };
    for (const e of EVENTS) window.addEventListener(e, onActivity, { passive: true, capture: true });
    const timer = window.setInterval(() => {
      if (idleHeld()) {
        markActive();
        setSecondsLeft(null);
        return;
      }
      const idleMs = Date.now() - lastActivity();
      const limitMs = minutes * 60_000;
      if (idleMs >= limitMs) {
        if (loggingOut.current) return;
        loggingOut.current = true;
        void auth!
          .logout()
          .catch(() => {})
          .finally(() => window.location.reload());
      } else if (idleMs >= limitMs - IDLE_WARNING_SECONDS * 1000) {
        setSecondsLeft(Math.ceil((limitMs - idleMs) / 1000));
      } else {
        setSecondsLeft(null);
      }
    }, 1_000);
    return () => {
      for (const e of EVENTS) window.removeEventListener(e, onActivity, { capture: true });
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn, minutes]);

  if (secondsLeft === null) return null;
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="idle-title" className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-surface rounded-card shadow-lg p-6 flex flex-col gap-4 text-center">
        <span className="mx-auto h-12 w-12 rounded-2xl bg-warning/15 text-warning flex items-center justify-center">
          <Clock size={24} />
        </span>
        <h2 id="idle-title" className="font-display font-bold text-lg text-ink">
          {tr("Are you still there?")}
        </h2>
        <p className="text-sm text-muted">{tr("For your security you'll be logged out in {{n}} seconds.", { n: secondsLeft })}</p>
        <Button
          onClick={() => {
            markActive();
            setSecondsLeft(null);
          }}
        >
          {tr("Stay signed in")}
        </Button>
      </div>
    </div>
  );
}
