// Re-mark Dictation and Typing answers scored before the 24 Nov rule
// ("a missing or wrong word that changes the sentence is never right"):
// an answer marked right that has such a slip gets its score capped just
// under the pass mark, and the saved result of its test is worked out again.
// Practice Modules, practice tests and mock tests only; real tests,
// recruitment tests and anything with a certificate are left.
//   npx tsx scripts/remarkExactSlips.ts            (dry run)
//   npx tsx scripts/remarkExactSlips.ts --apply
import { pool } from "../src/db.js";
import { capForImportantSlips, exactTargets, importantSlips } from "../src/placement/dictationCheck.js";
import { passThresholdForLevel } from "../src/placement/cefr.js";
import { loadScoreRows, settledResult, summarizeScores } from "../src/practiceTests/sessionScore.js";
import { scoringOptions } from "../src/placement/levels.js";
import { familyScoreScale } from "../src/practiceTests/modes.js";
import { testTypeOfExam } from "../src/catalogue/service.js";

const apply = process.argv.includes("--apply");
const rows = (
  await pool.query(
    `SELECT a.id AS attempt_id, a.session_id, sc.content_score, i.item_type_id, i.cefr_level, i.answer_set, i.content, a.response_text
     FROM attempts a JOIN scores sc ON sc.attempt_id = a.id JOIN items i ON i.id = a.item_id JOIN sessions s ON s.id = a.session_id
     WHERE i.item_type_id IN ('dictation', 'typing') AND sc.status = 'scored' AND a.response_text IS NOT NULL
       AND (s.delivery_mode IN ('practice', 'mock') OR (s.delivery_mode IS NULL AND s.session_type IN ('practice', 'drill')))
       -- Recruitment tests run as delivery_mode 'mock' but are real results: never re-marked.
       AND NOT EXISTS (SELECT 1 FROM recruitment_assessments ra WHERE ra.session_id = s.id)
       AND NOT EXISTS (SELECT 1 FROM certificates ce WHERE ce.session_id = s.id)`,
  )
).rows;

const hits: { attemptId: string; sessionId: string; from: number; to: number }[] = [];
for (const r of rows) {
  const targets = exactTargets(r.item_type_id, r.answer_set, r.content);
  if (!targets.length) continue;
  const bar = passThresholdForLevel(r.cefr_level);
  const score = Number(r.content_score);
  const important = importantSlips(targets, r.response_text);
  if (important > 0 && score >= bar) hits.push({ attemptId: r.attempt_id, sessionId: r.session_id, from: score, to: capForImportantSlips(score, bar, important) });
}
console.log(`${rows.length} scored answers checked, ${hits.length} to re-mark`);

let results = 0;
if (apply) {
  for (const h of hits) {
    await pool.query(`UPDATE scores SET content_score = $2, updated_at = now() WHERE attempt_id = $1 AND content_score = $3`, [h.attemptId, h.to, h.from]);
  }
  // Saved results of finished tests, worked out again as /complete does.
  for (const id of new Set(hits.map((h) => h.sessionId))) {
    const s = (await pool.query(`SELECT delivery_mode, composition, result FROM sessions WHERE id = $1 AND result IS NOT NULL`, [id])).rows[0];
    if (!s) continue;
    const c = (s.composition ?? {}) as Record<string, unknown>;
    const testTypeId = (c.testTypeId as string | undefined) ?? (c.examId ? await testTypeOfExam(c.examId as string) : null);
    const summary = summarizeScores(await loadScoreRows(id), testTypeId, scoringOptions(s.result?.scoring));
    const scale = s.delivery_mode === "mock" && !c.shortForm ? await familyScoreScale(testTypeId) : null;
    const result = await settledResult((c.levelTest as string | undefined) ?? null, summary, scale);
    if (!result) continue;
    await pool.query(`UPDATE sessions SET result = result || $2::jsonb WHERE id = $1`, [id, JSON.stringify(result)]);
    results++;
  }
}
console.log(apply ? `re-marked ${hits.length} answers, ${results} test results worked out again` : "dry run: nothing changed (add --apply)");
await pool.end();
