// Finishes onboarding and the placement test for test learner accounts, so a
// demo login goes straight to the roadmap instead of the 6-step questionnaire
// and the 30-minute placement test.
//
// Only accounts on test domains are touched (.test, .example, .invalid,
// example.com). Real people (gmail, edstellar.com, customer domains) are never
// changed. Each learner gets: a finished onboarding profile, one B1 placement
// result and a roadmap built from it (the same saveRoadmap the app uses).
//
//   npx tsx scripts/completeTestLearners.ts          # dry run: list only
//   npx tsx scripts/completeTestLearners.ts --apply  # write
import { pool } from "../src/db.js";
import { saveRoadmap } from "../src/roadmap/save.js";

const TEST_EMAIL = String.raw`(\.(test|example|invalid)$|@example\.com$)`;
const SKILLS = { listening: 60, speaking: 50, reading: 58, writing: 52 };
const LEVELS = { listening: "B1", speaking: "B1", reading: "B1", writing: "B1" };

async function main() {
  const apply = process.argv.includes("--apply");
  const { rows } = await pool.query(
    `SELECT u.id, u.email,
            coalesce(pp.onboarding_complete, false) AS onb,
            EXISTS (SELECT 1 FROM placements p WHERE p.user_id = u.id) AS pl,
            EXISTS (SELECT 1 FROM roadmaps r WHERE r.user_id = u.id) AS rm
       FROM users u LEFT JOIN participant_profiles pp ON pp.user_id = u.id
      WHERE u.role = 'learner' AND u.email ~* $1
        AND (coalesce(pp.onboarding_complete, false) = false
             OR NOT EXISTS (SELECT 1 FROM placements p WHERE p.user_id = u.id)
             OR NOT EXISTS (SELECT 1 FROM roadmaps r WHERE r.user_id = u.id))
      ORDER BY u.email`,
    [TEST_EMAIL],
  );
  console.log(`${rows.length} test learners need finishing${apply ? "" : " (dry run, add --apply to write)"}`);
  if (!apply) {
    for (const r of rows.slice(0, 15)) console.log(" ", r.email, r.onb ? "" : "onboarding", r.pl ? "" : "placement", r.rm ? "" : "roadmap");
    await pool.end();
    return;
  }
  let done = 0;
  for (const r of rows) {
    if (!r.onb) {
      await pool.query(
        `INSERT INTO participant_profiles (user_id, onboarding_step, onboarding_complete, goal_level, exam_reason,
           daily_minutes_preference, access_duration, access_window_start_date, access_window_duration_days, country, city, job_role)
         VALUES ($1, 'done', true, 'B2', 'job', 20, '3months', CURRENT_DATE, 90, 'IN', 'Chennai', 'other')
         ON CONFLICT (user_id) DO UPDATE SET
           onboarding_step = 'done', onboarding_complete = true,
           goal_level = coalesce(participant_profiles.goal_level, 'B2'),
           daily_minutes_preference = coalesce(participant_profiles.daily_minutes_preference, 20),
           access_duration = coalesce(participant_profiles.access_duration, '3months'),
           access_window_start_date = coalesce(participant_profiles.access_window_start_date, CURRENT_DATE),
           access_window_duration_days = coalesce(participant_profiles.access_window_duration_days, 90),
           country = coalesce(participant_profiles.country, 'IN'),
           updated_at = now()`,
        [r.id],
      );
    }
    if (!r.pl) {
      await pool.query(
        `INSERT INTO placements (user_id, overall_percent, cefr_level, skill_percents, skill_levels, status)
         VALUES ($1, 55, 'B1', $2, $3, 'certified')`,
        [r.id, JSON.stringify(SKILLS), JSON.stringify(LEVELS)],
      );
    }
    if (!r.rm) {
      // Build from their own latest placement when they already have one.
      const p = (await pool.query(`SELECT cefr_level, skill_percents FROM placements WHERE user_id = $1 ORDER BY taken_at DESC LIMIT 1`, [r.id])).rows[0];
      await saveRoadmap(r.id, p?.cefr_level ?? "B1", p?.skill_percents ?? SKILLS);
    }
    done++;
  }
  console.log(`finished ${done} test learners`);
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
