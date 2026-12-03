-- Read Aloud gives 40 seconds since 1803000000000 (owner request 25 Nov 2026);
-- its instruction still said "stopped after 30 seconds".
UPDATE item_types SET instruction_text = replace(instruction_text, 'stopped after 30 seconds', 'stopped after 40 seconds')
WHERE id = 'reading' AND instruction_text LIKE '%stopped after 30 seconds%';
