// Level check, 26 Nov 2026 (owner: "fix all the 735 questions"): replaces a
// question whose content is not at its labelled CEFR level with a new one
// written at that level. The new question takes the old one's place (same
// type, level, pool, set, order, exam part, skill tag, timer, mock approval);
// the old one is retired, so past answers keep their history. Both sides get
// the same new id, so local and live stay identical.
//
// Input: a JSON array of { replaces, content, answer_set, topic? }.
// Usage (from backend/):
//   npx tsx scripts/replaceLevelMismatches.ts <file.json>                 dry run on local
//   npx tsx scripts/replaceLevelMismatches.ts --apply <file.json>         local
//   SB_URL=... SB_KEY=... npx tsx scripts/replaceLevelMismatches.ts --live --apply <file.json>
//     live, through the Supabase REST API (service key passed in the shell, never saved)
// Undo: set the new rows to 'retired' and the old ones back to 'approved'
// (each new row's review_reason names the question it replaced).
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pool } from "../src/db.js";

interface Replacement {
  replaces: string;
  content: Record<string, unknown>;
  answer_set: Record<string, unknown>;
  topic?: string;
}

const PIPELINE = "levelfix-2026-11-26";
const apply = process.argv.includes("--apply");
const live = process.argv.includes("--live");
const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!file) throw new Error("usage: replaceLevelMismatches.ts [--live] [--apply] <file.json>");
const list: Replacement[] = JSON.parse(readFileSync(file, "utf8"));
// New ids are kept next to the input, so the live run reuses the local ones.
const idFile = file.replace(/\.json$/, ".ids.json");
const ids: Record<string, string> = existsSync(idFile) ? JSON.parse(readFileSync(idFile, "utf8")) : {};
for (const r of list) ids[r.replaces] ??= randomUUID();
writeFileSync(idFile, JSON.stringify(ids, null, 1));

const COPY = ["item_type_id", "cefr_level", "difficulty", "pool", "set_id", "set_order", "exam_part_id", "exam_order", "skill_tag", "timer_seconds", "mock_approved", "domain", "topic"] as const;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const mainText = (c: Record<string, unknown>) => String(c.sentence ?? c.text ?? c.passage ?? c.dialogue ?? c.question ?? c.story ?? c.prompt ?? (Array.isArray(c.groups) ? c.groups.join(" ") : ""));

// Listening and speaking questions need their new recording first; without
// --audio-ready the tool refuses them, so a test never gets a silent question.
const AUDIO_TYPES = new Set(["repeats", "short_answer", "sentence_builds", "story_retelling", "dictation", "conversations", "passage_comprehension", "response_selection"]);
const audioReady = process.argv.includes("--audio-ready");

function check(r: Replacement, o: Record<string, unknown>, taken: Set<string>) {
  if (AUDIO_TYPES.has(String(o.item_type_id)) && !audioReady && apply) throw new Error(`${r.replaces}: ${o.item_type_id} needs its recording first (run with --audio-ready once the audio is made)`);
  const t = norm(mainText(r.content));
  if (!t) throw new Error(`${r.replaces}: new content has no text`);
  if (taken.has(t)) throw new Error(`${r.replaces}: new text duplicates an existing question: "${mainText(r.content)}"`);
  if (o.item_type_id === "sentence_completion") {
    const s = String(r.content.sentence ?? "");
    const a = r.answer_set.acceptable_answers;
    if (!s.includes("___") || !Array.isArray(a) || !a.length) throw new Error(`${r.replaces}: sentence completion needs ___ and acceptable_answers`);
  }
  taken.add(t);
}

if (!live) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const taken = new Set((await client.query(`SELECT content FROM items WHERE status = 'approved'`)).rows.map((x) => norm(mainText(x.content))));
    let n = 0;
    for (const r of list) {
      const o = (await client.query(`SELECT * FROM items WHERE id = $1`, [r.replaces])).rows[0];
      if (!o) throw new Error(`${r.replaces}: not found`);
      if (o.status !== "approved") { console.log(`skip ${r.replaces}: already ${o.status}`); continue; }
      check(r, o, taken);
      await client.query(
        `INSERT INTO items (id, ${COPY.join(", ")}, content, answer_set, status, pipeline_version, review_reason)
         VALUES ($1, ${COPY.map((_, i) => `$${i + 2}`).join(", ")}, $${COPY.length + 2}, $${COPY.length + 3}, 'approved', '${PIPELINE}', $${COPY.length + 4})`,
        [ids[r.replaces], ...COPY.map((k) => (k === "topic" ? r.topic ?? o.topic : o[k])), JSON.stringify(r.content), JSON.stringify(r.answer_set), `replaces ${r.replaces} (level check 26 Nov 2026)`],
      );
      await client.query(`UPDATE items SET status = 'retired', review_reason = $2, updated_at = now() WHERE id = $1`, [r.replaces, `retired: content not at ${o.cefr_level}; replaced by ${ids[r.replaces]} (level check 26 Nov 2026)`]);
      n++;
    }
    console.log(`${n} of ${list.length} replaced on local${apply ? "" : " (dry run, rolled back)"}`);
    await client.query(apply ? "COMMIT" : "ROLLBACK");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
} else {
  const URL = process.env.SB_URL!.replace(/\/$/, "") + "/rest/v1/";
  const KEY = process.env.SB_KEY!;
  if (!URL || !KEY) throw new Error("SB_URL and SB_KEY are needed for --live");
  const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
  const get = async (q: string) => { const r = await fetch(URL + q, { headers: H }); if (!r.ok) throw new Error(`${q}: ${r.status} ${await r.text()}`); return r.json(); };
  let n = 0;
  for (const r of list) {
    const o = (await get(`items?select=*&id=eq.${r.replaces}`))[0];
    if (!o) throw new Error(`${r.replaces}: not found on live`);
    if (o.status !== "approved") { console.log(`skip ${r.replaces}: already ${o.status} on live`); continue; }
    if (AUDIO_TYPES.has(String(o.item_type_id)) && !audioReady && apply) throw new Error(`${r.replaces}: ${o.item_type_id} needs its recording first`);
    if (!apply) { n++; continue; }
    const row: Record<string, unknown> = { id: ids[r.replaces], content: r.content, answer_set: r.answer_set, status: "approved", pipeline_version: PIPELINE, review_reason: `replaces ${r.replaces} (level check 26 Nov 2026)` };
    for (const k of COPY) row[k] = k === "topic" ? r.topic ?? o.topic : o[k];
    const ins = await fetch(URL + "items", { method: "POST", headers: { ...H, Prefer: "return=minimal,resolution=ignore-duplicates" }, body: JSON.stringify(row) });
    if (!ins.ok) throw new Error(`insert for ${r.replaces}: ${ins.status} ${await ins.text()}`);
    const up = await fetch(URL + `items?id=eq.${r.replaces}`, { method: "PATCH", headers: { ...H, Prefer: "return=minimal" }, body: JSON.stringify({ status: "retired", review_reason: `retired: content not at ${o.cefr_level}; replaced by ${ids[r.replaces]} (level check 26 Nov 2026)`, updated_at: new Date().toISOString() }) });
    if (!up.ok) throw new Error(`retire ${r.replaces}: ${up.status} ${await up.text()}`);
    n++;
  }
  console.log(`${n} of ${list.length} ${apply ? "replaced on live" : "ready for live (dry run)"}`);
}
