-- Passage Reconstruction: 90 seconds to write, as its instructions say (owner
-- request 25 Nov 2026, after test-taker feedback). A question's limit is the
-- reading time (two_phase_read_seconds, 30) plus timer_seconds, so the write
-- time was 60. two_phase_write_seconds already says 90.
UPDATE item_types SET timer_seconds = 90 WHERE id = 'passage_reconstruction' AND timer_seconds = 60;
