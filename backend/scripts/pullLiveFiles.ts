// Download-only copy of named files from live file storage (Supabase) to
// this computer, for keeping local recordings the same as live. Never
// uploads or deletes anything.
//
// The storage keys are read from a separate file you create and delete
// yourself (default ~/.spica-live-storage.env), never from backend/.env,
// so the app's two-way file mirror is not switched on:
//   SUPABASE_URL=...
//   SUPABASE_SERVICE_KEY=...
//   FILE_MIRROR_BUCKET=...
//
//   npx tsx scripts/pullLiveFiles.ts <list-of-paths.txt> [keys-file]
// Each line of the list is a file path such as /uploads/item-audio/male/x.c3s.mp3.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [listFile, keysFile = path.join(os.homedir(), ".spica-live-storage.env")] = process.argv.slice(2);
if (!listFile) throw new Error("usage: npx tsx scripts/pullLiveFiles.ts <list-of-paths.txt> [keys-file]");
const env = Object.fromEntries(
  fs.readFileSync(keysFile, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")]),
);
const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: key, FILE_MIRROR_BUCKET: bucket } = env;
if (!url || !key || !bucket) throw new Error(`${keysFile} needs SUPABASE_URL, SUPABASE_SERVICE_KEY and FILE_MIRROR_BUCKET`);

const paths = fs.readFileSync(listFile, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
let ok = 0;
const failed: string[] = [];
for (const p of paths) {
  const rel = p.replace(/^\//, "");
  if (!rel.startsWith("uploads/") && !rel.startsWith("private/")) { failed.push(`${p} (not under uploads/ or private/)`); continue; }
  const r = await fetch(`${url}/storage/v1/object/${bucket}/${rel.split("/").map(encodeURIComponent).join("/")}`, {
    headers: { Authorization: `Bearer ${key}`, apikey: key },
  });
  if (!r.ok) { failed.push(`${p} (${r.status})`); await r.arrayBuffer().catch(() => null); continue; }
  const out = path.join(process.cwd(), rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
  ok++;
}
console.log(`downloaded ${ok} of ${paths.length}`);
if (failed.length) console.log("not downloaded:\n " + failed.join("\n "));
