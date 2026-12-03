import { Pool } from "pg";

// Connections to Postgres. The default of 10 queues requests once many people
// are in a test at the same time; DB_POOL_MAX raises it (stay under the
// database's own limit: Supabase's session pooler allows about 15 on the free
// plan, its transaction pooler on port 6543 many more). A request waits at most
// 10 s for a free connection instead of hanging.
// A database on another machine is always reached over TLS, even when the
// connection string does not say so (encryption statement, tracker row 88). A
// connection string with its own sslmode keeps it; a local database (this
// laptop, the CI service) has no TLS and needs none.
const DB_URL = process.env.DATABASE_URL ?? "";
const LOCAL_DB = !DB_URL.includes("@") || /@(localhost|127\.0\.0\.1|\[::1\]|postgres)(:|\/)/.test(DB_URL);
export const pool = new Pool({
  connectionString: DB_URL || undefined,
  ssl: !LOCAL_DB && !/[?&]sslmode=/.test(DB_URL) ? { rejectUnauthorized: false } : undefined,
  max: Number(process.env.DB_POOL_MAX) || 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

// Without this, an idle client erroring out (e.g. a dropped connection) crashes
// the whole process via an unhandled 'error' event — a known node-postgres gotcha.
pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client:", err);
});
