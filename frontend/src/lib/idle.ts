// Signs a person out after a stretch with no activity (mouse, keyboard,
// touch or scrolling), shared across tabs. While a question is on screen
// (a test, practice or the Coach) the clock is held, so nobody is cut off
// mid-test.
// The app default; an organization's own idle setting (Settings > Security) wins.
export const IDLE_LOGOUT_MINUTES = 30;
export const IDLE_WARNING_SECONDS = 60;
const KEY = "spica:lastActivity";

let held = 0;
// Returns the release function; call it when the question leaves the screen.
export function holdIdle(): () => void {
  held++;
  markActive();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    held = Math.max(0, held - 1);
    markActive();
  };
}
export const idleHeld = () => held > 0;

export function markActive(at = Date.now()) {
  try {
    localStorage.setItem(KEY, String(at));
  } catch {
    // Private windows can refuse storage; the in-tab value below still works.
  }
  lastLocal = at;
}
let lastLocal = Date.now();
export function lastActivity(): number {
  try {
    const v = Number(localStorage.getItem(KEY));
    if (Number.isFinite(v) && v > 0) return Math.max(v, lastLocal);
  } catch {
    // fall back to this tab only
  }
  return lastLocal;
}
