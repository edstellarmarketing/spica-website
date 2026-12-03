// Fills the four demo partner logins (partner-reseller / -channel / -affiliate /
// -referral @spica.test) with sample data for sales demos: organisations with
// demo licences and learners, orders through proforma, payment and allocation,
// commission, referrals, link clicks, sign-ups and earnings. Everything is
// invented and tagged so it can be removed again; no AI is called.
//
//   NOTIFICATION_EMAILS=false SMTP_HOST=127.0.0.1 SMTP_PORT=1 npx tsx scripts/seedDemoPartners.ts
//   ... npx tsx scripts/seedDemoPartners.ts --remove
//
// Run it with mail switched off as above: the org admin invite emails then fail
// quietly (the addresses are made up anyway) and no notification email is queued.
// It does not sign the partnership agreements: the partner signs in the portal.
// No payment_orders are created, so platform revenue figures are not changed.
import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { pool } from "../src/db.js";
import { createPartnerOrganisation, giveDemoLicences, partnerBalance } from "../src/channelPartners/organisations.js";
import { assignDemoLicence } from "../src/channelPartners/demoLicences.js";
import { createOrder, changeStatus } from "../src/channelPartners/orders.js";
import { sendProforma, recordPayment } from "../src/channelPartners/financeOrders.js";
import { allocateOrder } from "../src/channelPartners/allocations.js";

const DOMAIN = "partner-demo.example";
const TAG = "demo-seed";
const SUFFIX = " (Demo)";
const FIRST = ["Aarav", "Diya", "Kabir", "Meera", "Rohan", "Ananya", "Vikram", "Isha", "Arjun", "Priya", "Nikhil", "Sneha", "Rahul", "Kavya", "Siddharth", "Pooja", "Aditya", "Neha", "Karthik", "Lakshmi"];
const LAST = ["Sharma", "Iyer", "Menon", "Reddy", "Nair", "Kapoor", "Das", "Pillai", "Rao", "Joshi"];
let seed = 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function partner(email: string) {
  const p = (await pool.query(`SELECT * FROM channel_partners WHERE email = $1`, [email])).rows[0];
  if (!p) throw new Error(`No partner ${email}`);
  return p;
}

async function learners(tenantId: string, org: string, n: number, demo: number, actorId: string) {
  const hash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
  for (let i = 0; i < n; i++) {
    const f = FIRST[(i * 7 + org.length) % FIRST.length], l = LAST[(i * 3 + org.length) % LAST.length];
    const u = await pool.query(
      `INSERT INTO users (role, tenant_id, email, password_hash, first_name, last_name, email_verified, created_at) VALUES ('learner', $1, $2, $3, $4, $5, true, $6) RETURNING id`,
      [tenantId, `${slug(f)}.${slug(l)}.${i}@${slug(org).slice(0, 20)}.${DOMAIN}`, hash, f, l, daysAgo(1 + Math.floor(rnd() * 5))],
    );
    if (i < demo) await assignDemoLicence({ tenantId, userId: u.rows[0].id, actorId });
  }
}

async function orgsFor(p: any, staff: { id: string; role: string }, list: [string, "university" | "company", string, string, number, number, number][]) {
  const ids: Record<string, string> = {};
  // Fits the gifts into what the partner has left (a partner used in testing may have given some away).
  const left = (await partnerBalance(p.id)).left - 10;
  const want = list.reduce((n, x) => n + x[4], 0);
  const k = Math.min(1, Math.max(0, left) / want);
  for (const [name, category, admin, city, asked, people, usedAsked] of list) {
    const licences = Math.floor(asked * k), used = Math.min(usedAsked, licences);
    const { tenantId } = await createPartnerOrganisation({
      partnerId: p.id, actor: staff, name: name + SUFFIX, category, adminFullName: admin, adminEmail: `${slug(admin)}@${slug(name).slice(0, 20)}.${DOMAIN}`,
      demoLicences: licences, details: { city, state: city === "Dubai" ? "Dubai" : "Tamil Nadu", country: city === "Dubai" ? "United Arab Emirates" : "India", expectedLearners: people + 20 }, confirmDuplicate: true,
    });
    ids[name] = tenantId;
    await learners(tenantId, name, people, used, staff.id);
  }
  return ids;
}

async function order(p: any, staff: { id: string; role: string }, orgIds: string[], quantity: number, months: 1 | 3 | 6, upTo: "submitted" | "proforma_sent" | "payment_received" | "allocated") {
  const o: any = await createOrder({
    actor: staff, partnerId: p.id, submit: true,
    input: { organisationIds: orgIds, lines: [{ kind: "full_access", quantity }], inIndia: true, validUntil: "2027-01-31", licenceMonths: months, notes: TAG },
  });
  const id = o.id ?? o.order?.id;
  if (upTo === "submitted") return id;
  await sendProforma({ orderId: id, actor: staff, billTo: { name: p.full_name, email: p.email, address: "Sample address, Chennai", gstin: null } as never });
  if (upTo === "proforma_sent") return id;
  const total = (await pool.query(`SELECT total FROM partner_orders WHERE id = $1`, [id])).rows[0].total;
  await recordPayment({ orderId: id, actor: staff, method: "bank", reference: "UTR-DEMO-" + Math.floor(rnd() * 1e6), amount: total, receivedOn: new Date().toISOString().slice(0, 10) });
  if (upTo === "payment_received") return id;
  await changeStatus({ orderId: id, to: "confirmed", actor: staff });
  const per = Math.floor(quantity / orgIds.length);
  await allocateOrder({ orderId: id, actor: staff, items: orgIds.map((t) => ({ tenantId: t, licences: per, credits: 0 })) });
  return id;
}

async function create() {
  if ((await pool.query(`SELECT 1 FROM tenants WHERE name LIKE $1 AND channel_partner_id IS NOT NULL LIMIT 1`, ["%" + SUFFIX])).rowCount) {
    console.log("Demo partner data already exists. Run with --remove first.");
    return;
  }
  const s = (await pool.query(`SELECT id, role FROM users WHERE role = 'super_admin' AND deleted_at IS NULL ORDER BY created_at LIMIT 1`)).rows[0];
  const staff = { id: s.id as string, role: s.role as string };

  // Reseller and Channel Partner: organisations, demo licences, learners, orders.
  for (const [email, list] of [
    ["partner-reseller@spica.test", [["Sunrise College of Commerce", "university", "K. Selvam", "Coimbatore", 30, 26, 24], ["Coastal BPO Services", "company", "Rekha Menon", "Kochi", 25, 20, 18], ["Greenfield Engineering College", "university", "A. Joseph", "Madurai", 20, 12, 11], ["Gulf Star Logistics", "company", "Omar Haddad", "Dubai", 10, 4, 3]]],
    ["partner-channel@spica.test", [["Lakeside Arts and Science College", "university", "M. Suganya", "Chennai", 40, 32, 30], ["Metro Skills Academy", "company", "S. Ramesh", "Chennai", 25, 18, 16], ["Hilltop Institute of Technology", "university", "R. Prakash", "Salem", 30, 15, 12], ["Brightpath Retail", "company", "Neha Kapoor", "Bengaluru", 15, 6, 5], ["Valley Nursing College", "university", "Sr. Mary", "Trichy", 20, 0, 0]]],
  ] as const) {
    const p = await partner(email);
    const ids = await orgsFor(p, staff, list as never);
    const names = Object.keys(ids);
    if ((await partnerBalance(p.id)).left >= 10) await giveDemoLicences({ partnerId: p.id, tenantId: ids[names[0]], licences: 10, actor: staff });
    await order(p, staff, [ids[names[0]], ids[names[1]]], 40, 3, "allocated");
    await order(p, staff, [ids[names[2]]], 20, 3, "proforma_sent");
    await order(p, staff, [ids[names[1]]], 15, 1, "submitted");
    console.log(`${email}: ${names.length} organisations, 3 orders`);
  }

  // Affiliate: link clicks, sign-ups with the code, earnings (some paid).
  {
    const p = await partner("partner-affiliate@spica.test");
    const srcs = ["instagram", "youtube", "blog", null];
    const clicks: string[] = [];
    for (let d = 0; d < 45; d++) for (let k = 0; k < 3 + Math.floor(rnd() * 8); k++) clicks.push(`('${p.id}', '${randomBytes(8).toString("hex")}', ${srcs[Math.floor(rnd() * 4)] ? `'${srcs[Math.floor(rnd() * 3)]}'` : "NULL"}, current_date - ${d})`);
    await pool.query(`INSERT INTO partner_link_clicks (partner_id, visitor, src, clicked_on) VALUES ${clicks.join(",")}`);
    const hash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
    for (let i = 0; i < 14; i++) {
      const f = FIRST[(i * 5) % FIRST.length], l = LAST[(i * 7) % LAST.length], at = daysAgo(2 + i * 2);
      const t = await pool.query(`INSERT INTO tenants (name, type) VALUES ($1, 'individual_free') RETURNING id`, [`${f} ${l}${SUFFIX}`]);
      await pool.query(
        `INSERT INTO users (role, tenant_id, email, password_hash, first_name, last_name, email_verified, created_at, referred_by_partner_id, referred_via, referred_at, referred_src) VALUES ('learner', $1, $2, $3, $4, $5, true, $6, $7, $8, $6, $9)`,
        [t.rows[0].id, `${slug(f)}.${slug(l)}.aff${i}@${DOMAIN}`, hash, f, l, at, p.id, i % 5 === 4 ? "code" : "link", i % 5 === 4 ? null : "instagram"],
      );
    }
    const sales: [string, number, number, string | null][] = [["Full access · 3 months", 8900, 3, null], ["Real test", 4500, 6, null], ["Full access · 1 month", 3200, 9, null], ["Full access · 3 months", 8900, 15, null], ["Real test", 4500, 21, "PAY-DEMO-1110"], ["Full access · 1 month", 3200, 24, "PAY-DEMO-1110"]];
    for (const [what, base, ago, paid] of sales) {
      await pool.query(
        `INSERT INTO partner_earnings (partner_id, kind, source_type, source_id, description, base_amount, rate, amount, currency, earned_at, status, paid_at, paid_reference) VALUES ($1, 'affiliate_sale', 'payment_order', gen_random_uuid(), $2, $3, $4, $5, 'USD', $6, $7, $8, $9)`,
        [p.id, what, base, p.commission_percent, Math.round((base * Number(p.commission_percent)) / 100), daysAgo(ago), paid ? "paid" : "earned", paid ? daysAgo(ago - 10) : null, paid],
      );
    }
    console.log("partner-affiliate@spica.test: clicks, 14 sign-ups, 6 earnings");
  }

  // Referral: referrals in every status; won ones earned the fixed fee.
  {
    const p = await partner("partner-referral@spica.test");
    const leads: [string, "company" | "university", string, string, string, number, string | null][] = [
      ["Bayview Logistics", "company", "Sunita Rao", "India", "contacted", 3, null], ["St. Joseph's College", "university", "Thomas Mathew", "India", "submitted", 1, null],
      ["Metro Pharma", "company", "Vikram Shah", "India", "won", 16, null], ["Delta Retail", "company", "Aisha Khan", "United Arab Emirates", "won", 30, "PAY-DEMO-2210"],
      ["Orbit Tech Park", "company", "J. Fernandes", "India", "lost", 40, null],
    ];
    for (const [org, cat, contact, country, status, ago, paid] of leads) {
      const l = await pool.query(
        `INSERT INTO partner_leads (partner_id, organisation_name, category, contact_name, contact_email, country, expected_learners, notes, status, created_at, updated_at, won_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $10, $11) RETURNING id`,
        [p.id, org + SUFFIX, cat, contact, `${slug(contact)}@${slug(org)}.${DOMAIN}`, country, 50 + Math.floor(rnd() * 200), TAG, status, daysAgo(ago), status === "won" ? daysAgo(ago - 8) : null],
      );
      if (status === "won") {
        await pool.query(
          `INSERT INTO partner_earnings (partner_id, kind, source_type, source_id, lead_id, description, base_amount, amount, currency, earned_at, status, paid_at, paid_reference) VALUES ($1, 'referral_fee', 'license_purchase', gen_random_uuid(), $2, $3, 0, $4, $5, $6, $7, $8, $9)`,
          [p.id, l.rows[0].id, "Referral: " + org + SUFFIX, p.referral_fee, p.referral_fee_currency, daysAgo(ago - 8), paid ? "paid" : "earned", paid ? daysAgo(ago - 15) : null, paid],
        );
      }
    }
    console.log("partner-referral@spica.test: 5 referrals, 2 won");
  }
}

async function remove() {
  const partners = (await pool.query(`SELECT id FROM channel_partners WHERE email LIKE 'partner-%@spica.test'`)).rows.map((r) => r.id);
  const tenants = (await pool.query(`SELECT id FROM tenants WHERE name LIKE $1 AND (channel_partner_id = ANY($2) OR type = 'individual_free')`, ["%" + SUFFIX, partners])).rows.map((r) => r.id);
  const users = (await pool.query(`SELECT id FROM users WHERE tenant_id = ANY($1) OR email LIKE $2`, [tenants, "%." + DOMAIN])).rows.map((r) => r.id);
  const orders = (await pool.query(`SELECT id FROM partner_orders WHERE partner_id = ANY($1) AND notes = $2`, [partners, TAG])).rows.map((r) => r.id);
  await pool.query(`DELETE FROM partner_earnings WHERE partner_id = ANY($1) AND (lead_id IN (SELECT id FROM partner_leads WHERE notes = $2) OR paid_reference LIKE 'PAY-DEMO-%' OR (kind = 'affiliate_sale' AND source_id NOT IN (SELECT id FROM payment_orders)))`, [partners, TAG]);
  await pool.query(`DELETE FROM partner_leads WHERE partner_id = ANY($1) AND notes = $2`, [partners, TAG]);
  await pool.query(`DELETE FROM partner_link_clicks WHERE partner_id = ANY($1)`, [partners]);
  for (const t of ["partner_order_allocations", "partner_order_events", "partner_order_lines", "partner_order_organisations"]) await pool.query(`DELETE FROM ${t} WHERE order_id = ANY($1)`, [orders]);
  await pool.query(`DELETE FROM license_assignments WHERE user_id = ANY($1) OR tenant_id = ANY($2)`, [users, tenants]);
  await pool.query(`DELETE FROM license_purchases WHERE partner_order_id = ANY($1) OR tenant_id = ANY($2)`, [orders, tenants]);
  await pool.query(`DELETE FROM partner_orders WHERE id = ANY($1)`, [orders]);
  await pool.query(`DELETE FROM partner_allocations WHERE tenant_id = ANY($1)`, [tenants]);
  for (const [t, c] of [["entitlements", "user_id"], ["notifications", "user_id"], ["password_reset_tokens", "user_id"], ["auth_sessions", "user_id"], ["license_assignments", "user_id"]] as const) await pool.query(`DELETE FROM ${t} WHERE ${c} = ANY($1)`, [users]);
  await pool.query(`DELETE FROM license_purchases WHERE tenant_id = ANY($1)`, [tenants]);
  await pool.query(`DELETE FROM audit_log WHERE tenant_id = ANY($1)`, [tenants]);
  await pool.query(`DELETE FROM users WHERE id = ANY($1)`, [users]);
  await pool.query(`DELETE FROM tenants WHERE id = ANY($1)`, [tenants]);
  console.log(`Removed ${tenants.length} organisations/accounts, ${users.length} users, ${orders.length} orders.`);
}

(process.argv.includes("--remove") ? remove() : create())
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
