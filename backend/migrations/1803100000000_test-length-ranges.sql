-- Test lengths as ranges (owner decision 25 Nov 2026): the typical time
-- (from finished tests on live, or about 60-65% of the longest where there
-- weren't enough) to the longest the question timers allow, rounded to 5 min.
-- Shown on test cards, descriptions and candidate emails. duration_minutes
-- stays as it is (the assessment builder plans with it).
UPDATE test_types SET formats = '[{"kind": "online", "min": 30, "max": 50}]'::jsonb WHERE id = 'fourSkills';
UPDATE test_types SET formats = '[{"kind": "online", "min": 20, "max": 35}]'::jsonb WHERE id = 'speakingListening';
UPDATE test_types SET formats = '[{"kind": "online", "min": 30, "max": 50}]'::jsonb WHERE id = 'writing';
UPDATE test_types SET formats = '[{"kind": "online", "min": 45, "max": 70}]'::jsonb WHERE id = 'professional';
UPDATE test_types SET formats = '[{"kind": "online", "min": 40, "max": 75}]'::jsonb WHERE id = 'placement';
