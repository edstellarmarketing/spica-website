// Answer variations (scoring v2.1, 26 Nov 2026). Owner's request: accept an
// answer that says the same thing in another form.
//
//   names    "Katherine" for "Catherine", "Jon" for "John": a name typed or
//            heard a little differently is the same name.
//   numbers  "30th" = "thirtieth", "25" = "twenty-five", "1,000" = "one
//            thousand", typed or spoken (owner: accept figures in typed too).
//   times    "3:30" = "three thirty" = "half past three" = "3.30 pm";
//            "quarter to four" = "3:45"; "noon" = "12:00 pm".
//   context  Sentence Completion: other words that fit the sentence's
//            meaning and grammar ("represented" or "misrepresented"),
//            reviewed one by one and kept apart in answer_set.context_answers.
//
// Each part has its own switch (assessment_settings: accept_name_variants,
// accept_number_variants, accept_time_variants, accept_context_answers; 1 on,
// 0 off; on when unset).
// Off gives exactly the scoring before 26 Nov 2026 (git tag
// scoring-before-2026-11-26). See backend/GRADING.md, "Changes".
//
// Used by wordDiff (reports/wordDiff.ts), which every exact-sentence check
// goes through: Dictation, Repeats, Sentence Builds, Read Aloud, Typing, the
// level check and the feedback report.
import { CEFR_WORDS } from "../generation/data/cefrWords.js";

export interface AnswerVariantFlags {
  names: boolean;
  numbers: boolean;
  times: boolean;
  // Sentence Completion: also accept the answers in answer_set.context_answers
  // (other words that fit the sentence, added 26 Nov 2026; migration
  // 1803300000000_sentence-completion-context-answers.sql).
  contextAnswers: boolean;
}

let flags: AnswerVariantFlags = { names: true, numbers: true, times: true, contextAnswers: true };

export const answerVariantFlags = (): AnswerVariantFlags => flags;
export function setAnswerVariantFlags(next: Partial<AnswerVariantFlags>): void {
  flags = { ...flags, ...next };
}
export const anyAnswerVariants = () => flags.names || flags.numbers || flags.times;

// Saved with each test result (result.answerRules), so a result can be traced
// to the answer rules it was marked with: "2.1" plus the parts switched on,
// or "2.0" when all are off (the rules before 26 Nov 2026).
export function answerRulesVersion(): string {
  const on = (["names", "numbers", "times", "contextAnswers"] as const).filter((k) => flags[k]);
  return on.length ? `2.1 (${on.join(", ")}; 26 Nov 2026)` : "2.0";
}

// The accepted answers of a Sentence Completion (or short-answer) question:
// the original ones, plus the context answers when that switch is on.
export function acceptedAnswers(answerSet: unknown): string[] {
  const a = (answerSet ?? {}) as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x.trim()) : []);
  return [...list(a.acceptable_answers), ...(flags.contextAnswers ? list(a.context_answers) : [])];
}

// ---------- Tokens ----------

// One compared unit: the words as written (shown in feedback) and, for a
// number or a time, what it means.
export interface VariantToken {
  text: string;
  key?: string;
  // A name in the expected sentence (capitalised, not an everyday word).
  name?: boolean;
}

// Words as wordDiff splits them; with numbers or times on, "3:30", "3.30" and
// "1,000" stay one token.
export function splitTokens(s: string): string[] {
  const re = flags.numbers || flags.times ? /\d+(?:[:.,]\d+)+|[A-Za-z0-9'’-]+/g : /[A-Za-z0-9'’-]+/g;
  return (s.match(re) ?? []).map((w) => w.replace(/’/g, "'"));
}

const UNITS: Record<string, number> = {
  zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const SCALES: Record<string, number> = { hundred: 100, thousand: 1000, million: 1_000_000 };
const ORDINAL_UNITS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11,
  twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19,
};
const ORDINAL_TENS: Record<string, number> = {
  twentieth: 20, thirtieth: 30, fortieth: 40, fiftieth: 50, sixtieth: 60, seventieth: 70, eightieth: 80, ninetieth: 90,
};
const ORDINAL_SCALES: Record<string, number> = { hundredth: 100, thousandth: 1000, millionth: 1_000_000 };

const lower = (w: string) => w.toLowerCase();
const isNumberWord = (w: string) => {
  const x = lower(w);
  return x in UNITS || x in TENS || x in SCALES || x in ORDINAL_UNITS || x in ORDINAL_TENS || x in ORDINAL_SCALES;
};

// "twenty-five" is one written token: its parts are number words.
function numberParts(w: string): string[] | null {
  const parts = lower(w).split("-").filter(Boolean);
  return parts.length && parts.every(isNumberWord) ? parts : null;
}

// A figure: "25" -> 25; "1,000" -> 1000; "30th" -> 30 (ordinal).
function figure(w: string): { value: number; ordinal: boolean } | null {
  const x = lower(w);
  const ord = x.match(/^(\d+)(st|nd|rd|th)$/);
  if (ord) return { value: Number(ord[1]), ordinal: true };
  if (/^\d{1,3}(,\d{3})+$/.test(x)) return { value: Number(x.replace(/,/g, "")), ordinal: false };
  if (/^\d+$/.test(x)) return { value: Number(x), ordinal: false };
  return null;
}

// The longest run of number words from parts[0]: its value, whether it ends
// in an ordinal, and how many parts it used. "one hundred and five" = 105.
function readNumberWords(parts: string[]): { value: number; ordinal: boolean; used: number } | null {
  let total = 0;
  let current = 0;
  let used = 0;
  let any = false;
  let lastSmall: "unit" | "tens" | "scale" | null = null;
  for (let i = 0; i < parts.length; i++) {
    const w = lower(parts[i]);
    if (w === "and" && any && lastSmall === "scale" && i + 1 < parts.length && (lower(parts[i + 1]) in UNITS || lower(parts[i + 1]) in TENS || lower(parts[i + 1]) in ORDINAL_UNITS || lower(parts[i + 1]) in ORDINAL_TENS)) continue;
    if (w === "oh") break; // "oh" is only a digit inside a time or year (handled there)
    if (w in UNITS || w in ORDINAL_UNITS) {
      if (lastSmall === "unit") break;
      if (lastSmall === "tens" && (UNITS[w] ?? ORDINAL_UNITS[w]) >= 10) break;
      current += UNITS[w] ?? ORDINAL_UNITS[w];
      any = true;
      used = i + 1;
      lastSmall = "unit";
      if (w in ORDINAL_UNITS) return { value: total + current, ordinal: true, used };
      continue;
    }
    if (w in TENS || w in ORDINAL_TENS) {
      if (lastSmall === "unit" || lastSmall === "tens") break;
      current += TENS[w] ?? ORDINAL_TENS[w];
      any = true;
      used = i + 1;
      lastSmall = "tens";
      if (w in ORDINAL_TENS) return { value: total + current, ordinal: true, used };
      continue;
    }
    if (w in SCALES || w in ORDINAL_SCALES) {
      if (!any || lastSmall === "scale") break;
      const scale = SCALES[w] ?? ORDINAL_SCALES[w];
      if (scale === 100) current *= 100;
      else {
        total += current * scale;
        current = 0;
      }
      used = i + 1;
      lastSmall = "scale";
      if (w in ORDINAL_SCALES) return { value: total + current, ordinal: true, used };
      continue;
    }
    break;
  }
  return any ? { value: total + current, ordinal: false, used } : null;
}

const numberKey = (value: number, ordinal: boolean) => `${ordinal ? "o" : "n"}${value}`;

// ---------- Times ----------

const TIME_WORDS_BEFORE = new Set(["at", "by", "until", "till", "from", "to", "before", "after", "around", "about", "since", "between", "and"]);
const timeKey = (h: number, m: number, half?: "am" | "pm") => `t${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")}${half ? half : h > 12 || h === 0 ? (h === 0 ? "am" : "pm") : ""}`;

// "am"/"pm" at tokens[i]: "pm", "p.m" (split as "p","m"), "pm."; returns the
// half and how many tokens it used.
function readHalf(tokens: string[], i: number): { half: "am" | "pm"; used: number } | null {
  const a = lower(tokens[i] ?? "").replace(/\./g, "");
  if (a === "am" || a === "pm") return { half: a, used: 1 };
  if ((a === "a" || a === "p") && lower(tokens[i + 1] ?? "") === "m") return { half: a === "a" ? "am" : "pm", used: 2 };
  return null;
}

// A small number (0-59) at tokens[i], in words or figures: value and tokens used.
function readSmall(tokens: string[], i: number): { value: number; used: number } | null {
  const t = tokens[i];
  if (t === undefined) return null;
  const f = figure(t);
  if (f && !f.ordinal) return f.value <= 59 ? { value: f.value, used: 1 } : null;
  const parts = numberParts(t);
  if (parts && parts.length > 1) {
    const r = readNumberWords(parts);
    return r && !r.ordinal && r.used === parts.length && r.value <= 59 ? { value: r.value, used: 1 } : null;
  }
  const r = readNumberWords(tokens.slice(i, i + 2));
  return r && !r.ordinal && r.value <= 59 ? { value: r.value, used: r.used } : null;
}

// A time starting at tokens[i], or null.
function readTime(tokens: string[], i: number): { key: string; used: number } | null {
  const t = lower(tokens[i]);
  if (t === "noon" || t === "midday") return { key: timeKey(12, 0, "pm"), used: 1 };
  if (t === "midnight") return { key: timeKey(0, 0, "am"), used: 1 };

  // "3:30", "15:30", "3.30" (+ am/pm)
  const clock = t.match(/^(\d{1,2})[:.](\d{2})$/);
  if (clock) {
    const h = Number(clock[1]);
    const m = Number(clock[2]);
    if (h <= 23 && m <= 59) {
      const half = readHalf(tokens, i + 1);
      return { key: timeKey(h, m, half?.half), used: 1 + (half?.used ?? 0) };
    }
  }
  // "3pm", "3:30pm"
  const glued = t.match(/^(\d{1,2})(?:[:.](\d{2}))?(am|pm)$/);
  if (glued && Number(glued[1]) <= 12) return { key: timeKey(Number(glued[1]), Number(glued[2] ?? 0), glued[3] as "am" | "pm"), used: 1 };

  // "half past three", "quarter to four", "ten past five", "twenty-five to six"
  let amount: { value: number; used: number } | null = null;
  if (t === "half") amount = { value: 30, used: 1 };
  else if (t === "quarter") amount = { value: 15, used: 1 };
  else if (t === "a" && lower(tokens[i + 1] ?? "") === "quarter") amount = { value: 15, used: 2 };
  else amount = readSmall(tokens, i);
  if (amount && amount.value >= 1 && amount.value <= 30) {
    let j = i + amount.used;
    const minutesWord = lower(tokens[j] ?? "") === "minutes" || lower(tokens[j] ?? "") === "minute";
    if (minutesWord) j++;
    // "ten past five" yes; "two to three people" no: a plain number needs
    // "minutes" or a usual clock amount.
    const clockAmount = t === "half" || t === "quarter" || t === "a" || minutesWord || [5, 10, 20, 25].includes(amount.value);
    const rel = lower(tokens[j] ?? "");
    if (clockAmount && (rel === "past" || rel === "after" || rel === "to" || rel === "before")) {
      const hour = readSmall(tokens, j + 1);
      if (hour && hour.value >= 1 && hour.value <= 12) {
        const half = readHalf(tokens, j + 1 + hour.used);
        const past = rel === "past" || rel === "after";
        const h = past ? hour.value : hour.value === 1 ? 12 : hour.value - 1;
        const m = past ? amount.value : 60 - amount.value;
        return { key: timeKey(h, m, half?.half), used: j + 1 + hour.used + (half?.used ?? 0) - i };
      }
    }
  }

  // An hour (1-12) in words or figures, then o'clock / am-pm / minutes.
  const hour = readSmall(tokens, i);
  if (hour && hour.value >= 1 && hour.value <= 12) {
    const j = i + hour.used;
    const next = lower(tokens[j] ?? "");
    if (next === "o'clock" || next === "oclock") {
      const half = readHalf(tokens, j + 1);
      return { key: timeKey(hour.value, 0, half?.half), used: hour.used + 1 + (half?.used ?? 0) };
    }
    const half = readHalf(tokens, j);
    if (half) return { key: timeKey(hour.value, 0, half.half), used: hour.used + half.used };
    // "three thirty", "seven oh five": only after "at", "by", "until"... or before am/pm.
    let minutes: { value: number; used: number } | null = null;
    if (next === "oh") {
      const d = readSmall(tokens, j + 1);
      if (d && d.value <= 9) minutes = { value: d.value, used: 1 + d.used };
    } else {
      const m = readSmall(tokens, j);
      if (m && m.value >= 10) minutes = m;
    }
    if (minutes) {
      const half2 = readHalf(tokens, j + minutes.used);
      const before = lower(tokens[i - 1] ?? "");
      if (half2 || TIME_WORDS_BEFORE.has(before)) return { key: timeKey(hour.value, minutes.value, half2?.half), used: hour.used + minutes.used + (half2?.used ?? 0) };
    }
  }
  return null;
}

// ---------- Names ----------

// A rough sound key for names: Catherine/Katherine, Jon/John, Steven/Stephen.
export function nameSound(w: string): string {
  let s = lower(w).replace(/[^a-z]/g, "");
  if (!s) return "";
  s = s
    .replace(/ph/g, "f")
    .replace(/ck/g, "k")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/[cq]/g, "k")
    .replace(/x/g, "ks")
    .replace(/z/g, "s")
    .replace(/th/g, "t")
    .replace(/gh/g, "g")
    .replace(/v/g, "f")
    .replace(/y/g, "i")
    .replace(/(?<=.)h/g, "")
    .replace(/(.)\1+/g, "$1");
  return s[0] + s.slice(1).replace(/[aeiouw]/g, "");
}

function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// The same name written or heard another way. Only for a name in the expected
// sentence; a different name (Mary for John) is still a different word.
export function sameName(name: string, said: string): boolean {
  const a = lower(name).replace(/[^a-z]/g, "");
  const b = lower(said).replace(/[^a-z]/g, "");
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length < 3 || b.length < 3) return false;
  const sa = nameSound(a);
  const sb = nameSound(b);
  if (sa.length >= 2 && sa === sb) return true;
  // A one-letter spelling difference, same first letter.
  return editDistance(a, b) <= 1 && a[0] === b[0];
}

// A capitalised word that isn't an everyday English word (in any form): a
// name. Days, months and words like "Taxis" at the start of a sentence are
// everyday words, so "Thursday" for "Tuesday" is still a different word.
function everyday(x: string): boolean {
  if (CEFR_WORDS[x]) return true;
  for (const end of ["s", "es", "'s"]) if (x.endsWith(end) && CEFR_WORDS[x.slice(0, -end.length)]) return true;
  return x.endsWith("ies") && !!CEFR_WORDS[x.slice(0, -3) + "y"];
}
function looksLikeName(w: string): boolean {
  if (!/^[A-Z][a-z'’-]+$/.test(w)) return false;
  const x = lower(w).replace(/’/g, "'");
  return x !== "i" && !everyday(x);
}

// ---------- Grouping ----------

// The tokens of one text, with numbers and times grouped into one unit each
// (when those switches are on). expected: the right answer (names are
// marked there only).
export function variantTokens(raw: string[], expected = false): VariantToken[] {
  const out: VariantToken[] = [];
  for (let i = 0; i < raw.length; ) {
    if (flags.times) {
      const t = readTime(raw, i);
      if (t) {
        out.push({ text: raw.slice(i, i + t.used).join(" "), key: t.key });
        i += t.used;
        continue;
      }
    }
    if (flags.numbers) {
      const f = figure(raw[i]);
      if (f) {
        out.push({ text: raw[i], key: numberKey(f.value, f.ordinal) });
        i++;
        continue;
      }
      // Years said in two parts: "nineteen ninety-five" = 1995, "twenty twenty-four" = 2024.
      const first = readSmall(raw, i);
      if (first && first.value >= 11 && first.value <= 20 && first.used === 1) {
        // The second part: one or two whole tokens reading 10-99 ("ninety five", "ninety-five").
        let second: { value: number; end: number } | null = null;
        for (const end of [i + 3, i + 2]) {
          if (end > raw.length || figure(raw[i + 1] ?? "")) continue;
          const toks = raw.slice(i + 1, end);
          if (!toks.every((x) => numberParts(x))) continue;
          const parts = toks.flatMap((x) => numberParts(x)!);
          const r = readNumberWords(parts);
          if (r && !r.ordinal && r.used === parts.length && r.value >= 10 && r.value <= 99) {
            second = { value: r.value, end };
            break;
          }
        }
        if (second) {
          out.push({ text: raw.slice(i, second.end).join(" "), key: numberKey(first.value * 100 + second.value, false) });
          i = second.end;
          continue;
        }
      }
      if (numberParts(raw[i])) {
        // The longest run of whole tokens that reads as one number
        // ("one hundred and twenty-five"); "and" only inside it.
        let maxEnd = i;
        while (maxEnd < raw.length && (numberParts(raw[maxEnd]) || lower(raw[maxEnd]) === "and")) maxEnd++;
        let done = false;
        for (let end = maxEnd; end > i && !done; end--) {
          if (lower(raw[end - 1]) === "and") continue;
          const parts = raw.slice(i, end).flatMap((x) => numberParts(x) ?? ["and"]);
          const r = readNumberWords(parts);
          if (r && r.used === parts.length) {
            out.push({ text: raw.slice(i, end).join(" "), key: numberKey(r.value, r.ordinal) });
            i = end;
            done = true;
          }
        }
        if (done) continue;
      }
    }
    out.push({ text: raw[i], name: expected && flags.names ? looksLikeName(raw[i]) : undefined });
    i++;
  }
  return out;
}

// Two units mean the same thing: the same number, the same time (a time with
// no am/pm matches either), or the same name.
export function sameVariant(expected: VariantToken, said: VariantToken): boolean {
  if (expected.key && said.key) {
    if (expected.key === said.key) return true;
    if (expected.key[0] === "t" && said.key[0] === "t") {
      const a = expected.key.replace(/(am|pm)$/, "");
      const b = said.key.replace(/(am|pm)$/, "");
      const ha = expected.key.match(/(am|pm)$/)?.[1];
      const hb = said.key.match(/(am|pm)$/)?.[1];
      return a === b && (!ha || !hb || ha === hb);
    }
    // "at three" = "at 3:00": an hour alone is the same as that hour on the dot.
    const [tk, nk] = expected.key[0] === "t" ? [expected.key, said.key] : said.key[0] === "t" ? [said.key, expected.key] : [];
    if (tk && nk) {
      const m = tk.match(/^t(\d+):00(am|pm)?$/);
      return !!m && nk === `n${m[1]}`;
    }
    return false;
  }
  if (expected.name && !said.key) return sameName(expected.text, said.text);
  return false;
}
