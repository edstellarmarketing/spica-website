// Listening questions are heard, not read: the learner's browser plays the
// recording and never needs the script. Sending it would let anyone read the
// answer in the browser's developer tools (a Dictation sentence, the words to
// repeat), so these fields stay on the server. KEEP IN SYNC with
// AUDIO_FIRST_TYPES in frontend/src/lib/testItemDisplay.ts.
export const HEARD_TYPES = new Set([
  "repeats", "short_answer", "sentence_builds", "story_retelling", "dictation", "conversations", "passage_comprehension",
  "response_selection", "lc_listen_mcq", "lc_listen_reply", "lc_listen_dialogue", "lc_listen_conversation", "lc_listen_long",
]);
const SCRIPT_FIELDS = ["text", "dialogue", "story", "question", "groups", "audio", "prompt", "sentence", "script", "transcript", "exact"];

// What the learner's browser gets of a question's content. For a dialogue,
// only who speaks and how long each turn is (to highlight the speaker while
// the recording plays), never the words.
export function learnerContent(itemTypeId: string, content: unknown): unknown {
  if (!HEARD_TYPES.has(itemTypeId) || !content || typeof content !== "object") return content;
  const c = { ...(content as Record<string, unknown>) };
  if (typeof c.dialogue === "string") {
    const turns = c.dialogue
      .split(/\s*(?=\b[A-Z]:\s)/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => {
        const m = p.match(/^([A-Z]):\s*([\s\S]*)$/);
        return m ? { speaker: m[1], text: m[2].trim() } : { speaker: "A", text: p };
      })
      .filter((t) => t.text);
    const len = (t: string) => t.replace(/\s+/g, "").length || 1;
    c.dialogueTurns = turns.map((t) => ({ speaker: t.speaker, chars: len(`Speaker ${t.speaker}`) + len(t.text) }));
    c.questionChars = typeof c.question === "string" ? len(c.question) : 1;
  }
  for (const f of SCRIPT_FIELDS) delete c[f];
  return c;
}

// Shared by placement and practice routes — same item shape either way,
// `skills` included only when the caller's query actually selected it.
export function toItemPayload(row: {
  id: string;
  item_type_id: string;
  content: unknown;
  skills?: string[];
  input_method: string;
  instruction_text: string;
  question_instruction: string;
  timer_seconds: number | null;
  two_phase_read_seconds: number | null;
  two_phase_write_seconds: number | null;
  // Only selected where the screen needs them (practice tests).
  prep_seconds?: number | null;
  min_words?: number | null;
  max_words?: number | null;
}) {
  return {
    id: row.id,
    itemTypeId: row.item_type_id,
    content: learnerContent(row.item_type_id, row.content),
    ...(row.skills ? { skills: row.skills } : {}),
    inputMethod: row.input_method,
    instructionText: row.instruction_text,
    questionInstruction: row.question_instruction,
    timerSeconds: row.timer_seconds,
    twoPhaseReadSeconds: row.two_phase_read_seconds,
    twoPhaseWriteSeconds: row.two_phase_write_seconds,
    prepSeconds: row.prep_seconds ?? null,
    minWords: row.min_words ?? null,
    maxWords: row.max_words ?? null,
  };
}
