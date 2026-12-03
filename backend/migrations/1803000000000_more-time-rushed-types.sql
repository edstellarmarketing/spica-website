-- More answer time where test takers ran out (owner OK 25 Nov 2026, after
-- test-taker feedback that the test felt rushed). From finished tests on live,
-- answers that used 95% or more of their time: Sentence Completion 20%,
-- Read Aloud 21%, Repeats 17% (other types 4-12%).
UPDATE item_types SET timer_seconds = 25 WHERE id = 'sentence_completion' AND timer_seconds = 20;
UPDATE item_types SET timer_seconds = 40 WHERE id = 'reading' AND timer_seconds = 30;
UPDATE item_types SET timer_seconds = 18 WHERE id = 'repeats' AND timer_seconds = 15;
