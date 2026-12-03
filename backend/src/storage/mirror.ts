// Keeps the local file folders (uploads/ and private/) mirrored in private
// storage: Supabase Storage today, Amazon S3 on AWS (S3_BUCKET set). Hosts
// whose disk is wiped on restart get the files back; on AWS, S3 is the safe
// copy of the server's disk.
// The app keeps reading and writing local files as before: on start the files
// are downloaded from the bucket, and a scan every few seconds uploads new or
// changed files and removes deleted ones from the bucket.
//
// Off unless S3_BUCKET, or SUPABASE_URL, SUPABASE_SERVICE_KEY and
// FILE_MIRROR_BUCKET, are set, so local development is unchanged.
import { mkdir, readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { DeleteObjectsCommand, GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const ROOTS = ["uploads", "private"];
const SCAN_MS = 15_000;
// Downloads land here first (outside the mirrored folders), then move in.
const TMP_DIR = ".file-mirror-tmp";

// Where the copies are kept: Supabase Storage today, or Amazon S3 on AWS
// (S3_BUCKET set). Both are private; the app never serves files from them
// directly.
interface Store {
  name: string;
  ensureBucket(): Promise<void>;
  // Every object under a top folder ("uploads" or "private").
  list(prefix: string): Promise<{ key: string; size: number }[]>;
  put(key: string, body: Buffer): Promise<void>;
  remove(keys: string[]): Promise<void>;
  // null when the object doesn't exist.
  get(key: string): Promise<Buffer | null>;
}

// S3 (on AWS): the bucket is created with the infrastructure (private,
// encrypted, versioned, with lifecycle rules); credentials come from the
// server's IAM role, or AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY.
function s3Store(bucket: string, region: string): Store {
  const s3 = new S3Client({ region });
  return {
    name: `s3://${bucket}`,
    async ensureBucket() {},
    async list(prefix) {
      const out: { key: string; size: number }[] = [];
      let token: string | undefined;
      do {
        const r = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: `${prefix}/`, ContinuationToken: token }));
        for (const o of r.Contents ?? []) if (o.Key) out.push({ key: o.Key, size: o.Size ?? -1 });
        token = r.IsTruncated ? r.NextContinuationToken : undefined;
      } while (token);
      return out;
    },
    async put(key, body) {
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ServerSideEncryption: "AES256" }));
    },
    async remove(keys) {
      if (keys.length) await s3.send(new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true } }));
    },
    async get(key) {
      try {
        const r = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
        return r.Body ? Buffer.from(await r.Body.transformToByteArray()) : null;
      } catch (err) {
        if ((err as { name?: string }).name === "NoSuchKey") return null;
        throw err;
      }
    },
  };
}

// Supabase Storage, through its REST API.
function supabaseStore(c: { url: string; key: string; bucket: string }): Store {
  const headers = (extra: Record<string, string> = {}) => ({ Authorization: `Bearer ${c.key}`, apikey: c.key, ...extra });
  const objectUrl = (key: string) => `${c.url}/storage/v1/object/${c.bucket}/${key.split("/").map(encodeURIComponent).join("/")}`;
  async function listAll(prefix: string): Promise<{ key: string; size: number }[]> {
    const out: { key: string; size: number }[] = [];
    for (let offset = 0; ; offset += 1000) {
      const r = await fetch(`${c.url}/storage/v1/object/list/${c.bucket}`, {
        method: "POST",
        headers: headers({ "Content-Type": "application/json" }),
        body: JSON.stringify({ prefix, limit: 1000, offset }),
      });
      if (!r.ok) throw new Error(`list ${prefix}: ${r.status} ${await r.text()}`);
      const rows = (await r.json()) as { name: string; id: string | null; metadata: { size?: number } | null }[];
      for (const row of rows) {
        const key = prefix ? `${prefix}/${row.name}` : row.name;
        if (row.id === null) out.push(...(await listAll(key)));
        else out.push({ key, size: row.metadata?.size ?? -1 });
      }
      if (rows.length < 1000) return out;
    }
  }
  return {
    name: c.bucket,
    async ensureBucket() {
      await fetch(`${c.url}/storage/v1/bucket`, {
        method: "POST",
        headers: headers({ "Content-Type": "application/json" }),
        body: JSON.stringify({ id: c.bucket, name: c.bucket, public: false }),
      })
        // Usually "already exists": the reply isn't needed, but it must be closed.
        .then(discard)
        .catch(() => null);
    },
    list: listAll,
    async put(key, body) {
      const r = await fetch(objectUrl(key), { method: "POST", headers: headers({ "x-upsert": "true", "Content-Type": "application/octet-stream" }), body: new Uint8Array(body) });
      if (!r.ok) throw new Error(`upload ${key}: ${r.status} ${await r.text()}`);
      await discard(r);
    },
    async remove(keys) {
      const r = await fetch(`${c.url}/storage/v1/object/${c.bucket}`, {
        method: "DELETE",
        headers: headers({ "Content-Type": "application/json" }),
        body: JSON.stringify({ prefixes: keys }),
      });
      if (!r.ok) throw new Error(`delete: ${r.status} ${await r.text()}`);
      await discard(r);
    },
    async get(key) {
      const r = await fetch(objectUrl(key), { headers: headers() });
      if (!r.ok) {
        await discard(r);
        if (r.status === 400 || r.status === 404) return null;
        throw new Error(`download ${key}: ${r.status}`);
      }
      return Buffer.from(await r.arrayBuffer());
    },
  };
}

// S3 when S3_BUCKET is set (AWS), else Supabase Storage when its three
// settings are set, else off (local development).
function config(): Store | null {
  if (process.env.S3_BUCKET) return s3Store(process.env.S3_BUCKET, process.env.AWS_REGION || "ap-south-1");
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY;
  const bucket = process.env.FILE_MIRROR_BUCKET;
  return url && key && bucket ? supabaseStore({ url, key, bucket }) : null;
}

// Every reply must be read or closed. An unread body leaves its connection
// paused; when the server later closes it, Node's fetch (undici) fails an
// internal assert(!this.paused) outside any try/catch and the process exits
// (the Render crashes of 2026-10-22, a few minutes after each start).
async function discard(r: globalThis.Response): Promise<void> {
  await r.body?.cancel().catch(() => {});
}

async function localFiles(): Promise<Map<string, { size: number; mtimeMs: number }>> {
  const files = new Map<string, { size: number; mtimeMs: number }>();
  async function walk(dir: string) {
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) await walk(p);
      else if (e.isFile()) {
        const s = await stat(p).catch(() => null);
        if (s) files.set(p.split(path.sep).join("/"), { size: s.size, mtimeMs: s.mtimeMs });
      }
    }
  }
  for (const root of ROOTS) await walk(root);
  return files;
}

// What the bucket holds, as last seen: local path -> size and mtime when uploaded.
let synced = new Map<string, { size: number; mtimeMs: number }>();
let running = false;
// Files missing at the last scan: removed from the bucket only if still
// missing at the next one.
let missingBefore = new Set<string>();
// Deletions wait until the start-up download has finished.
let restoring = false;

async function scan(c: Store) {
  if (running) return;
  running = true;
  try {
    // Only files known before this scan can count as deleted: one downloaded
    // while the scan walks the folders isn't in its snapshot, and used to be
    // removed from the bucket by mistake.
    const knownBefore = new Set(synced.keys());
    const now = await localFiles();
    for (const [key, f] of now) {
      const before = synced.get(key);
      if (before && before.size === f.size && before.mtimeMs === f.mtimeMs) continue;
      try {
        await c.put(key, await readFile(key));
        synced.set(key, f);
      } catch (err) {
        console.error("[file-mirror]", (err as Error).message);
      }
    }
    const missing = new Set<string>();
    if (!restoring) {
      for (const k of knownBefore) {
        if (now.has(k) || !synced.has(k)) continue;
        // Really gone from disk, not a folder that couldn't be read.
        const st = await stat(k).catch((err: NodeJS.ErrnoException) => (err.code === "ENOENT" ? null : "unknown"));
        if (st === null) missing.add(k);
      }
    }
    const gone = [...missing].filter((k) => missingBefore.has(k));
    missingBefore = new Set([...missing].filter((k) => !gone.includes(k)));
    for (let i = 0; i < gone.length; i += 100) {
      const batch = gone.slice(i, i + 100);
      try {
        await c.remove(batch);
        for (const k of batch) synced.delete(k);
      } catch (err) {
        console.error("[file-mirror]", (err as Error).message);
      }
    }
  } finally {
    running = false;
  }
}

// Lists the bucket and starts the scan; files not on disk yet are downloaded
// in the background, or on demand when asked for first.
export async function startFileMirror(): Promise<void> {
  const c = config();
  if (!c) return;
  const started = Date.now();
  await c.ensureBucket();

  let remote: { key: string; size: number }[];
  try {
    remote = (await Promise.all(ROOTS.map((r) => c.list(r)))).flat();
  } catch (err) {
    // Start without the old files rather than not at all; nothing is deleted
    // from the bucket, since nothing counts as synced yet.
    console.error("[file-mirror] could not list the bucket:", (err as Error).message);
    remote = [];
  }
  for (const o of remote) remoteKeys.add(o.key);
  const local = await localFiles();
  // Nothing is downloaded at start-up: every file (listening audio,
  // recordings, photos) is fetched from the bucket the first time something
  // needs it, then kept. A restart then costs almost no bandwidth.
  // Files already on disk and in the bucket count as synced.
  synced = new Map([...local].filter(([k]) => remoteKeys.has(k)));
  console.log(`[file-mirror] ${remote.length} files in ${c.name}; fetched on demand (${Math.round((Date.now() - started) / 1000)}s to list)`);
  active = c;
  setInterval(() => void scan(c), SCAN_MS).unref();
}

// A stored file the server reads itself (a recording to score or check, an ID
// photo): fetched from the bucket first if it isn't on this disk yet.
export async function ensureFile(absPath: string): Promise<void> {
  const key = path.relative(process.cwd(), absPath).split(path.sep).join("/");
  if (key.startsWith("uploads/") || key.startsWith("private/")) await ensureLocal(key);
}

// Question recordings a test is about to play ("/uploads/…" URLs): fetched
// from the bucket now, in the background and a few at a time, so the first
// play doesn't wait for the download (3–5 s after a restart). Already-local
// files cost nothing.
export function warmFiles(uris: string[]): void {
  const keys = [...new Set(uris.map((u) => u.replace(/^\//, "")).filter((k) => k.startsWith("uploads/")))];
  let next = 0;
  const worker = async () => {
    while (next < keys.length) await ensureLocal(keys[next++]).catch(() => false);
  };
  for (let i = 0; i < Math.min(6, keys.length); i++) void worker();
}

// The bucket's files, and the mirror once started.
const remoteKeys = new Set<string>();
let active: Store | null = null;
const inFlight = new Map<string, Promise<boolean>>();

// Downloads one bucket file to its local path unless it's already there.
// Written to a temporary file first, so the scan never uploads half a file.
function ensureLocal(key: string): Promise<boolean> {
  const c = active;
  if (!c || !remoteKeys.has(key)) return Promise.resolve(false);
  const pending = inFlight.get(key);
  if (pending) return pending;
  const job = (async () => {
    if (await stat(key).catch(() => null)) return false;
    const body = await c.get(key);
    if (!body) {
      console.error(`[file-mirror] download ${key}: not found`);
      return false;
    }
    const tmp = path.join(TMP_DIR, `${randomUUID()}`);
    await mkdir(TMP_DIR, { recursive: true });
    await writeFile(tmp, body);
    await mkdir(path.dirname(key), { recursive: true });
    await rename(tmp, key);
    const st = await stat(key);
    synced.set(key, { size: st.size, mtimeMs: st.mtimeMs });
    return true;
  })()
    .catch((err) => {
      console.error(`[file-mirror] download ${key}:`, (err as Error).message);
      return false;
    })
    .finally(() => inFlight.delete(key));
  inFlight.set(key, job);
  return job;
}

// A private proctoring file (served by its own endpoint, not express.static)
// that isn't downloaded yet after a restart: fetched now.
export function ensurePrivateFile(rel: string): Promise<boolean> {
  return ensureLocal(`private/proctoring/${rel}`);
}

// Before express.static("uploads"): a file not downloaded yet is fetched now.
export function mirrorMissingUploads(req: Request, _res: Response, next: NextFunction) {
  if (!active) return next();
  let rel: string;
  try {
    rel = path.posix.normalize(decodeURIComponent(req.path));
  } catch {
    return next();
  }
  const key = `uploads${rel}`;
  if (rel.includes("..") || !key.startsWith("uploads/")) return next();
  ensureLocal(key).finally(() => next());
}

// One-off seeding: uploads every local file the bucket doesn't have yet
// (deploy/huggingface/copy-data.sh runs it from the machine with the files).
export async function pushAllFiles(): Promise<number> {
  const c = config();
  if (!c) throw new Error("Set S3_BUCKET (AWS), or SUPABASE_URL, SUPABASE_SERVICE_KEY and FILE_MIRROR_BUCKET");
  await c.ensureBucket();
  const remote = new Map((await Promise.all(ROOTS.map((r) => c.list(r)))).flat().map((o) => [o.key, o.size]));
  const queue = [...(await localFiles())].filter(([k, f]) => remote.get(k) !== f.size).map(([k]) => k);
  const total = queue.length;
  let done = 0;
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let k = queue.shift(); k; k = queue.shift()) {
        await c.put(k, await readFile(k)).catch((err) => console.error("[file-mirror]", (err as Error).message));
        if (++done % 200 === 0) console.log(`[file-mirror] ${done}/${total}`);
      }
    }),
  );
  return total;
}

// Move day (AWS): copies every file from the Supabase bucket to S3 (only
// files S3 doesn't have yet, or of a different size), then checks both hold
// the same files. Needs both sets of settings: S3_BUCKET (and AWS_REGION) and
// SUPABASE_URL, SUPABASE_SERVICE_KEY, FILE_MIRROR_BUCKET. Safe to run again.
export async function copySupabaseToS3(): Promise<{ copied: number; total: number; missingAfter: string[] }> {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_KEY;
  const bucket = process.env.FILE_MIRROR_BUCKET;
  if (!process.env.S3_BUCKET || !url || !key || !bucket) throw new Error("Set S3_BUCKET, AWS_REGION, SUPABASE_URL, SUPABASE_SERVICE_KEY and FILE_MIRROR_BUCKET");
  const from = supabaseStore({ url, key, bucket });
  const to = s3Store(process.env.S3_BUCKET, process.env.AWS_REGION || "ap-south-1");
  const source = (await Promise.all(ROOTS.map((r) => from.list(r)))).flat();
  const have = new Map((await Promise.all(ROOTS.map((r) => to.list(r)))).flat().map((o) => [o.key, o.size]));
  const queue = source.filter((o) => have.get(o.key) !== o.size).map((o) => o.key);
  let copied = 0;
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let k = queue.shift(); k; k = queue.shift()) {
        try {
          const body = await from.get(k);
          if (body) {
            await to.put(k, body);
            if (++copied % 500 === 0) console.log(`[copy] ${copied} copied`);
          }
        } catch (err) {
          console.error("[copy]", k, (err as Error).message);
        }
      }
    }),
  );
  const after = new Set((await Promise.all(ROOTS.map((r) => to.list(r)))).flat().map((o) => o.key));
  return { copied, total: source.length, missingAfter: source.map((o) => o.key).filter((k) => !after.has(k)) };
}
