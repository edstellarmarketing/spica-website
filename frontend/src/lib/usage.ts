// Product usage analytics: which screens and features signed-in people use.
// First-party only (Spica's own server): no cookies, no third-party tracker,
// no text people type. Screen paths have their ids removed on the server.
// Events are sent in small batches, and dropped quietly if sending fails.

type UsageEvent =
  | "page"
  | "language_change"
  | "practice_start"
  | "practice_test_start"
  | "practice_test_finish"
  | "coach_message"
  | "placement_start";

let enabled = false;
let queue: { event: UsageEvent; path: string }[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function device(): "phone" | "tablet" | "computer" {
  const w = typeof window !== "undefined" ? window.innerWidth : 1280;
  return w < 640 ? "phone" : w < 1024 ? "tablet" : "computer";
}

export function setUsageEnabled(on: boolean): void {
  enabled = on;
  if (!on) queue = [];
}

export function flushUsage(): void {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!queue.length) return;
  const events = queue.splice(0, 25);
  const body = JSON.stringify({ lang: document.documentElement.lang || null, device: device(), events });
  fetch("/api/usage/events", { method: "POST", credentials: "include", keepalive: true, headers: { "Content-Type": "application/json" }, body }).catch(() => {});
  if (queue.length) flushUsage();
}

export function track(event: UsageEvent, path: string = window.location.pathname): void {
  if (!enabled) return;
  queue.push({ event, path });
  if (queue.length >= 20) return flushUsage();
  if (!timer) timer = setTimeout(flushUsage, 10_000);
}

// Features used, worked out from the request the app makes, so each screen
// doesn't need its own tracking code.
const FEATURE_REQUESTS: [RegExp, UsageEvent][] = [
  [/^\/placement\/session$/, "placement_start"],
  [/^\/practice\/session$/, "practice_start"],
  [/^\/practice-tests\/session$/, "practice_test_start"],
  [/^\/practice-tests\/session\/[^/]+\/complete$/, "practice_test_finish"],
  [/^\/coach\/session\/[^/]+\/messages$/, "coach_message"],
];
export function trackRequest(method: string | undefined, path: string): void {
  if (!enabled || method !== "POST") return;
  const clean = path.split("?")[0];
  const hit = FEATURE_REQUESTS.find(([re]) => re.test(clean));
  if (hit) track(hit[1]);
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushUsage();
  });
}
