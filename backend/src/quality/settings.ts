// Assessment settings Spica staff can change: level test pass marks, the
// wait before a new level test, how many real tests a question may appear
// in, and how long a learner has to appeal a result.
import { pool } from "../db.js";
import { setAnswerVariantFlags } from "../placement/answerVariants.js";

export interface QualitySettings {
  levelPassOverall: number;
  levelSkillMin: number;
  levelRetakeDays: number;
  exposureCap: number;
  appealDays: number;
  // Scoring v2.1 switches (26 Nov 2026): 1 on, 0 off. Off restores the
  // scoring before that day for that part (backend/GRADING.md, "Changes").
  acceptNameVariants: number;
  acceptNumberVariants: number;
  acceptTimeVariants: number;
  acceptContextAnswers: number;
  sectionTimers: number;
}

const KEYS: Record<keyof QualitySettings, string> = {
  levelPassOverall: "level_pass_overall",
  levelSkillMin: "level_skill_min",
  levelRetakeDays: "level_retake_days",
  exposureCap: "exposure_cap",
  appealDays: "appeal_days",
  acceptNameVariants: "accept_name_variants",
  acceptNumberVariants: "accept_number_variants",
  acceptTimeVariants: "accept_time_variants",
  acceptContextAnswers: "accept_context_answers",
  sectionTimers: "section_timers",
};
export const DEFAULT_SETTINGS: QualitySettings = {
  levelPassOverall: 70,
  levelSkillMin: 50,
  levelRetakeDays: 7,
  exposureCap: 40,
  appealDays: 14,
  acceptNameVariants: 1,
  acceptNumberVariants: 1,
  acceptTimeVariants: 1,
  acceptContextAnswers: 1,
  sectionTimers: 1,
};

// The answer-matching switches are read where answers are marked, which
// can't wait for the database, so each load copies them there.
function applyScoringSwitches(v: QualitySettings): void {
  setAnswerVariantFlags({
    names: v.acceptNameVariants !== 0,
    numbers: v.acceptNumberVariants !== 0,
    times: v.acceptTimeVariants !== 0,
    contextAnswers: v.acceptContextAnswers !== 0,
  });
}

let cached: { at: number; value: QualitySettings } | null = null;

export async function qualitySettings(): Promise<QualitySettings> {
  if (cached && Date.now() - cached.at < 60_000) return cached.value;
  const r = await pool.query(`SELECT key, value FROM assessment_settings`);
  const byKey = new Map(r.rows.map((x) => [x.key as string, Number(x.value)]));
  const value = Object.fromEntries(
    (Object.keys(KEYS) as (keyof QualitySettings)[]).map((k) => [k, byKey.get(KEYS[k]) ?? DEFAULT_SETTINGS[k]]),
  ) as unknown as QualitySettings;
  cached = { at: Date.now(), value };
  applyScoringSwitches(value);
  return value;
}

export async function saveQualitySettings(changes: Partial<QualitySettings>, actorId: string): Promise<QualitySettings> {
  for (const [k, v] of Object.entries(changes) as [keyof QualitySettings, number][]) {
    if (v === undefined) continue;
    await pool.query(
      `INSERT INTO assessment_settings (key, value, updated_by) VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`,
      [KEYS[k], v, actorId],
    );
  }
  cached = null;
  return qualitySettings();
}

// Keeps the answer-matching switches current (a change on another server
// instance, or straight in the database, is picked up within a minute).
export function watchScoringSwitches(): void {
  const load = () => qualitySettings().catch((err) => console.error("scoring switches not loaded:", err));
  void load();
  setInterval(load, 60_000).unref();
}
