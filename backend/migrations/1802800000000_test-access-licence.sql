-- Up Migration
-- Test access (24 Nov 2026): a limited profile for testing accounts, next to
-- the 7-day partner demo. English 4 Skills Essentials only: the first set of
-- each question type at every level A1-C2 in Practice Modules, 1 full practice
-- test, 1 full mock test; the final assessment and the AI Coach are shown but
-- locked. Not sold (inactive product); given by staff, 30 days by default.
INSERT INTO products (id, kind, test_type_id, name, description, price_paise, duration_days, attempts, active, sort_order)
VALUES ('test_access', 'prep', 'fourSkills', 'Test access: English 4 Skills Essentials (30 days)',
  'Testing account: one Practice Modules set per question type and level, 1 practice test and 1 mock test. Final assessment and AI Coach shown but locked.', 0, 30, 0, false, 999)
ON CONFLICT (id) DO NOTHING;
ALTER TABLE entitlements DROP CONSTRAINT entitlements_source_check;
ALTER TABLE entitlements ADD CONSTRAINT entitlements_source_check CHECK (source = ANY (ARRAY['purchase'::text, 'credit'::text, 'grant'::text, 'included'::text, 'partner_demo'::text, 'test_access'::text]));

-- Down Migration
DELETE FROM entitlements WHERE source = 'test_access';
ALTER TABLE entitlements DROP CONSTRAINT entitlements_source_check;
ALTER TABLE entitlements ADD CONSTRAINT entitlements_source_check CHECK (source = ANY (ARRAY['purchase'::text, 'credit'::text, 'grant'::text, 'included'::text, 'partner_demo'::text]));
DELETE FROM products WHERE id = 'test_access';
