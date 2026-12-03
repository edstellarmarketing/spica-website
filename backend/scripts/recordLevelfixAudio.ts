// Level check, 26-27 Nov 2026: records the new listening/speaking questions
// written by replaceLevelMismatches.ts, in the approved voices and reading
// format (googleTts Chirp 3 HD Sulafat/Alnilam, spokenSsml), both voices,
// accent by level for questions in a set (trialAccent), like
// voice/missingAudio.ts. Files go to uploads/item-audio/<voice>/<id>.c3s.mp3
// and item_audio rows to the local database.
//
// Usage (from backend/, the questions already applied locally with --audio-ready):
//   GOOGLE_TTS_API_KEY=... npx tsx scripts/recordLevelfixAudio.ts scripts/levelfix/audio-*.ids.json
// Then upload with --upload-live (SB_URL, SB_KEY): copies each file to the
// live file bucket and writes the same item_audio rows on live.
import "dotenv/config";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { pool } from "../src/db.js";
import { synthesizeSpeech, VOICE_FILE_SUFFIX, type Accent } from "../src/voice/googleTts.js";
import { getSpokenSegments } from "../src/voice/spokenText.js";
import { spokenSsml } from "../src/voice/spokenSsml.js";
import { trialAccent } from "../src/voice/missingAudio.js";

const VOICES = ["male", "female"] as const;
const UPLOADS = path.join(process.cwd(), "uploads", "item-audio");
const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const uploadLive = process.argv.includes("--upload-live");
const ids = [...new Set(files.flatMap((f) => Object.values(JSON.parse(readFileSync(f, "utf8")) as Record<string, string>)))];
console.log(`${ids.length} questions`);

if (!uploadLive) {
  if (!process.env.GOOGLE_TTS_API_KEY) throw new Error("GOOGLE_TTS_API_KEY is needed");
  const rows = (
    await pool.query(
      `SELECT i.id, i.item_type_id, i.content, i.cefr_level, (e.id IS NOT NULL AND e.is_active) AS in_set,
         (SELECT count(*)::int FROM items o JOIN exam_parts op ON op.id = o.exam_part_id
          WHERE op.exam_id = e.id AND o.status = 'approved' AND o.item_type_id = i.item_type_id AND o.cefr_level = i.cefr_level AND o.id < i.id) AS position
       FROM items i LEFT JOIN exam_parts ep ON ep.id = i.exam_part_id LEFT JOIN exams e ON e.id = ep.exam_id
       WHERE i.id = ANY($1::uuid[]) AND i.status = 'approved'`,
      [ids],
    )
  ).rows;
  if (rows.length !== ids.length) throw new Error(`${ids.length - rows.length} questions are not approved locally yet`);
  let made = 0, skipped = 0, failed = 0;
  for (const item of rows) {
    const ssml = spokenSsml(item.item_type_id, item.content);
    const text = ssml ?? getSpokenSegments(item.item_type_id, item.content).join(". ");
    if (!text) { console.log(`no spoken text: ${item.id}`); failed++; continue; }
    const accent: Accent = item.in_set ? trialAccent(item.position, item.cefr_level) : "en-US";
    for (const voice of VOICES) {
      const file = path.join(UPLOADS, voice, `${item.id}${VOICE_FILE_SUFFIX}`);
      const has = await pool.query(`SELECT 1 FROM item_audio WHERE item_id = $1 AND voice_id = $2 AND uri LIKE '%' || $3`, [item.id, voice, VOICE_FILE_SUFFIX]);
      if (has.rowCount && existsSync(file)) { skipped++; continue; }
      const speech = await synthesizeSpeech(text, voice, accent, { ssml: !!ssml });
      if (!speech || !speech.audioBuffer.length) { console.log(`failed: ${item.id} ${voice}`); failed++; continue; }
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, speech.audioBuffer);
      await pool.query(
        `INSERT INTO item_audio (item_id, voice_id, accent, uri, duration_ms) VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (item_id, voice_id) DO UPDATE SET uri = EXCLUDED.uri, duration_ms = EXCLUDED.duration_ms, accent = EXCLUDED.accent`,
        [item.id, voice, accent, `/uploads/item-audio/${voice}/${item.id}${VOICE_FILE_SUFFIX}`, speech.durationMs],
      );
      made++;
      if (made % 50 === 0) console.log(`${made} recordings made`);
    }
  }
  console.log(`made ${made}, already there ${skipped}, failed ${failed}`);
} else {
  const URL = process.env.SB_URL!.replace(/\/$/, ""), KEY = process.env.SB_KEY!;
  const H = { apikey: KEY, Authorization: `Bearer ${KEY}` };
  const audio = (await pool.query(`SELECT item_id, voice_id, accent, uri, duration_ms FROM item_audio WHERE item_id = ANY($1::uuid[])`, [ids])).rows;
  if (audio.length !== ids.length * 2) throw new Error(`expected ${ids.length * 2} recordings locally, found ${audio.length}`);
  let up = 0;
  for (const a of audio) {
    const key = a.uri.replace(/^\//, "");
    const body = await readFile(path.join(process.cwd(), key));
    const r = await fetch(`${URL}/storage/v1/object/spica-files/${key}`, { method: "POST", headers: { ...H, "Content-Type": "audio/mpeg", "x-upsert": "true" }, body });
    if (!r.ok) throw new Error(`upload ${key}: ${r.status} ${await r.text()}`);
    up++;
  }
  const ins = await fetch(`${URL}/rest/v1/item_audio?on_conflict=item_id,voice_id`, {
    method: "POST",
    headers: { ...H, "Content-Type": "application/json", Prefer: "return=minimal,resolution=merge-duplicates" },
    body: JSON.stringify(audio),
  });
  if (!ins.ok) throw new Error(`item_audio on live: ${ins.status} ${await ins.text()}`);
  console.log(`uploaded ${up} files and ${audio.length} item_audio rows to live`);
}
await pool.end();
