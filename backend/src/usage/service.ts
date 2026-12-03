import { pool } from "../db.js";

// Product usage analytics: which screens and features people use, so the team
// can see what is used, what is not, and where people stop. First-party only:
// no cookies, no IP address, no third-party tracker. Screen paths are stored
// with ids replaced by ":id", so no names, emails or codes end up here.

// Features the app reports besides "page" (a screen opened). Anything else is
// refused, so the table only ever holds known, harmless names.
export const USAGE_EVENTS = [
  "page",
  "language_change",
  "practice_start",
  "practice_test_start",
  "practice_test_finish",
  "coach_message",
  "placement_start",
] as const;
export type UsageEvent = (typeof USAGE_EVENTS)[number];

const ID_PART = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+|[A-Z0-9]{6,}|[A-Za-z0-9_-]{20,})$/;

// "/learners/3f2c…/report?x=1" → "/learners/:id/report"
export function normalisePath(path: string | null | undefined): string | null {
  if (!path) return null;
  const clean = path.split(/[?#]/)[0].slice(0, 200);
  if (!clean.startsWith("/")) return null;
  const parts = clean.split("/").map((p) => (ID_PART.test(p) ? ":id" : p.replace(/[^A-Za-z0-9_.:-]/g, "")));
  return parts.join("/") || "/";
}

export function deviceOf(device: unknown): "phone" | "tablet" | "computer" | null {
  return device === "phone" || device === "tablet" || device === "computer" ? device : null;
}

export interface UsageInput {
  event: UsageEvent;
  path?: string | null;
}

export async function recordUsage(
  user: { id: string; role: string; tenantId: string | null },
  events: UsageInput[],
  lang: string | null,
  device: string | null,
): Promise<number> {
  if (!events.length) return 0;
  const values: unknown[] = [];
  const rows = events.slice(0, 25).map((e, i) => {
    values.push(user.id, user.tenantId, user.role, e.event, normalisePath(e.path), lang, device);
    const b = i * 7;
    return `($${b + 1}, $${b + 2}, $${b + 3}, $${b + 4}, $${b + 5}, $${b + 6}, $${b + 7})`;
  });
  await pool.query(`INSERT INTO usage_events (user_id, tenant_id, role, event, path, lang, device) VALUES ${rows.join(", ")}`, values);
  return rows.length;
}

export interface UsageSummary {
  days: number;
  activeToday: number;
  active7: number;
  active30: number;
  pageViews: number;
  daily: { day: string; users: number; views: number }[];
  pages: { path: string; views: number; users: number }[];
  features: { event: string; uses: number; users: number }[];
  roles: { role: string; users: number }[];
  languages: { lang: string; users: number }[];
  devices: { device: string; users: number }[];
}

export async function usageSummary(days: number): Promise<UsageSummary> {
  const d = Math.min(Math.max(Math.round(days) || 30, 1), 365);
  const since = `now() - make_interval(days => $1)`;
  const q = <T>(sql: string, params: unknown[] = [d]) => pool.query(sql, params).then((r) => r.rows as T[]);
  const [[active], daily, pages, features, roles, languages, devices] = await Promise.all([
    q<{ today: string; d7: string; d30: string; views: string }>(
      `SELECT count(DISTINCT user_id) FILTER (WHERE created_at >= date_trunc('day', now())) AS today,
              count(DISTINCT user_id) FILTER (WHERE created_at >= now() - interval '7 days') AS d7,
              count(DISTINCT user_id) FILTER (WHERE created_at >= now() - interval '30 days') AS d30,
              count(*) FILTER (WHERE event = 'page' AND created_at >= ${since}) AS views
         FROM usage_events WHERE created_at >= now() - greatest(make_interval(days => $1), interval '30 days')`,
    ),
    q<{ day: string; users: string; views: string }>(
      `SELECT to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS day, count(DISTINCT user_id) AS users,
              count(*) FILTER (WHERE event = 'page') AS views
         FROM usage_events WHERE created_at >= ${since} GROUP BY 1 ORDER BY 1`,
    ),
    q<{ path: string; views: string; users: string }>(
      `SELECT path, count(*) AS views, count(DISTINCT user_id) AS users FROM usage_events
        WHERE event = 'page' AND path IS NOT NULL AND created_at >= ${since}
        GROUP BY path ORDER BY views DESC LIMIT 25`,
    ),
    q<{ event: string; uses: string; users: string }>(
      `SELECT event, count(*) AS uses, count(DISTINCT user_id) AS users FROM usage_events
        WHERE event <> 'page' AND created_at >= ${since} GROUP BY event ORDER BY uses DESC`,
    ),
    q<{ role: string; users: string }>(
      `SELECT role, count(DISTINCT user_id) AS users FROM usage_events WHERE created_at >= ${since} GROUP BY role ORDER BY users DESC`,
    ),
    q<{ lang: string; users: string }>(
      `SELECT coalesce(lang, 'unknown') AS lang, count(DISTINCT user_id) AS users FROM usage_events WHERE created_at >= ${since} GROUP BY 1 ORDER BY users DESC`,
    ),
    q<{ device: string; users: string }>(
      `SELECT coalesce(device, 'unknown') AS device, count(DISTINCT user_id) AS users FROM usage_events WHERE created_at >= ${since} GROUP BY 1 ORDER BY users DESC`,
    ),
  ]);
  const n = (v: string | number | undefined) => Number(v ?? 0);
  return {
    days: d,
    activeToday: n(active?.today),
    active7: n(active?.d7),
    active30: n(active?.d30),
    pageViews: n(active?.views),
    daily: daily.map((r) => ({ day: r.day, users: n(r.users), views: n(r.views) })),
    pages: pages.map((r) => ({ path: r.path, views: n(r.views), users: n(r.users) })),
    features: features.map((r) => ({ event: r.event, uses: n(r.uses), users: n(r.users) })),
    roles: roles.map((r) => ({ role: r.role, users: n(r.users) })),
    languages: languages.map((r) => ({ lang: r.lang, users: n(r.users) })),
    devices: devices.map((r) => ({ device: r.device, users: n(r.users) })),
  };
}

// Kept 13 months, then removed (run daily).
export async function pruneUsage(): Promise<number> {
  const r = await pool.query(`DELETE FROM usage_events WHERE created_at < now() - interval '13 months'`);
  return r.rowCount ?? 0;
}
