// Testing accounts with "test access" (30 days): the first Practice Modules
// set of every question type in all four modules at every level A1-C2; in
// English 4 Skills Essentials 1 full practice test and 1 full mock test; the final assessment and the
// AI Coach shown but locked (see channelPartners/demoLicences.ts PROFILES).
// Individual learners; the password is set directly (never stored in code).
//
//   TEST_PASSWORD='...' npx tsx scripts/createTestAccounts.ts test1@spica.test test2@spica.test
//   npx tsx scripts/createTestAccounts.ts --remove test1@spica.test test2@spica.test
// Then run scripts/completeTestLearners.ts --apply so onboarding and the
// placement test are already done.
import bcrypt from "bcrypt";
import { pool } from "../src/db.js";

const DAYS = 30;

async function main() {
  const remove = process.argv.includes("--remove");
  const emails = process.argv.slice(2).filter((a) => a.includes("@")).map((e) => e.trim().toLowerCase());
  if (!emails.length) throw new Error("give the account emails");
  if (remove) {
    for (const email of emails) {
      const u = (await pool.query(`SELECT id, tenant_id FROM users WHERE lower(email) = $1`, [email])).rows[0];
      if (!u) continue;
      await pool.query(`UPDATE users SET deleted_at = now() WHERE id = $1`, [u.id]);
      await pool.query(`UPDATE entitlements SET revoked_at = now() WHERE user_id = $1 AND source = 'test_access' AND revoked_at IS NULL`, [u.id]);
      await pool.query(`UPDATE auth_sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`, [u.id]);
      console.log("removed", email);
    }
    return;
  }
  const password = process.env.TEST_PASSWORD;
  if (!password || password.length < 8) throw new Error("set TEST_PASSWORD (8 characters or more)");
  const hash = await bcrypt.hash(password, 10);
  for (const email of emails) {
    let u = (await pool.query(`SELECT id, tenant_id FROM users WHERE lower(email) = $1 AND deleted_at IS NULL`, [email])).rows[0];
    const first = email.split("@")[0].replace(/^\w/, (c) => c.toUpperCase());
    if (!u) {
      const t = await pool.query(`INSERT INTO tenants (name, type) VALUES ($1, 'individual_free') RETURNING id`, [`${first} (testing account)`]);
      u = (
        await pool.query(
          `INSERT INTO users (role, tenant_id, email, password_hash, first_name, last_name, email_verified) VALUES ('learner', $1, $2, $3, $4, 'Tester', true) RETURNING id, tenant_id`,
          [t.rows[0].id, email, hash, first],
        )
      ).rows[0];
    } else {
      await pool.query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [u.id, hash]);
    }
    const has = await pool.query(`SELECT 1 FROM entitlements WHERE user_id = $1 AND source = 'test_access' AND revoked_at IS NULL AND ends_at > now()`, [u.id]);
    if (!has.rowCount) {
      await pool.query(
        `INSERT INTO entitlements (user_id, product_id, test_type_id, attempts_total, attempts_used, starts_at, ends_at, source, tenant_id)
         VALUES ($1, 'test_access', 'fourSkills', 0, 0, now(), now() + make_interval(days => $2), 'test_access', $3)`,
        [u.id, DAYS, u.tenant_id],
      );
    }
    console.log("ready", email, `(test access for ${DAYS} days)`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
