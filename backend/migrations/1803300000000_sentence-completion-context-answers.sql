-- Scoring v2.1, part 2 of 3 (owner request, 26 Nov 2026): Sentence Completion
-- "context answers". Other words that fit the sentence's grammar and meaning
-- (for example "represented" where the key says "misrepresented"), reviewed
-- one by one by Claude on 26 Nov 2026 from (a) every wrong answer learners
-- actually typed that used the hint word, and (b) every key with a negative
-- prefix (un-, in-, dis-, mis-...) where the plain word could also fit.
-- Kept apart from acceptable_answers in answer_set.context_answers, so they
-- can be switched off (assessment_settings accept_context_answers = 0) or
-- removed exactly:
--   UPDATE items SET answer_set = answer_set - 'context_answers' - 'context_answers_added'
--   WHERE answer_set ? 'context_answers_added' AND answer_set->>'context_answers_added' = '2026-11-26';
-- Saved results are not re-marked.
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["trained"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$She ___ (train) for months before she ran her first marathon.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["cooked"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$I ___ (cook) all afternoon, so the kitchen is a mess.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["will rain"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Look at those dark clouds! It ___ (rain) soon.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["have been working"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$I ___ (work) here for six years, and I still enjoy it.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["saved"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Tom ___ (save) a lot of money this year.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["is given"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$It is vital that every patient ___ (give) clear instructions.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["would have reacted"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Had I known earlier, I ___ differently.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["will buy"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$I ___ (buy) a new laptop next week.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["will be studying"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Next year Aiko ___ (study) medicine in Osaka.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["attributed"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$The success of the campaign was largely ___ to social media.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["has played"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Rosa ___ (play) tennis since she was eight.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["will have studied"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$By the time the course ends, I ___ (study) here for four years.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["will have been working"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$By next June, I ___ (work) here for ten years.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["bearable"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$The noise from the motorway is ___ during the summer months.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["expected"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$The results of the survey were completely ___.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["avoidable"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Patients should be warned of any ___ side effects before treatment begins.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["reconcilable"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$The two accounts of what happened at the meeting are completely ___.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["admissible"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$The judge ruled that the recording was ___ as evidence.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["relevant"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Her remarks were ___ to the matter under discussion.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["represented"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$The figures were deliberately ___ to make the results look better.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["satisfaction"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$Employees expressed growing ___ with the new shift system.$s$;
UPDATE items SET answer_set = answer_set || jsonb_build_object('context_answers', $j$["sustainable"]$j$::jsonb, 'context_answers_added', '2026-11-26')
WHERE item_type_id = 'sentence_completion' AND content->>'sentence' = $s$At current rates of use, the region's water supply is ___.$s$;
