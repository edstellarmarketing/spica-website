// Typed sentences (Dictation): which slips are small and which change the
// sentence, with a short reason for each, and tips on full stops and capital
// letters (user, 24 Nov 2026: "one small slip is fine, but it is important in
// that particular sentence").
//
// Small slips: a missing, extra or swapped "a", "an" or "the"; a one-letter
// typo in a longer word that isn't itself another English word. Hyphens,
// spacing, short forms (don't = do not) and punctuation are not slips at all.
// Every other missing, wrong or extra word is important: an answer with one
// is not right, however long the sentence. Punctuation and capitals are tips
// only and never cost marks.
import { wordDiff, diffSummary, type WordOp } from "../reports/wordDiff.js";
import { canonicalSpelling } from "./spelling.js";
import { CEFR_WORDS } from "../generation/data/cefrWords.js";

const ARTICLES = new Set(["a", "an", "the"]);
const PREPOSITIONS = new Set(
  "about above across after against along among around at before behind below beneath beside besides between beyond by down during except for from in inside into near of off on onto out outside over past since through throughout till to toward towards under underneath until up upon via with within without".split(
    " ",
  ),
);
const NEGATIONS = new Set(["not", "no", "never", "nothing", "nobody", "none", "nor", "neither", "nowhere"]);
const PRONOUNS = new Set(
  "i me my mine myself you your yours yourself yourselves he him his himself she her hers herself it its itself we us our ours ourselves they them their theirs themselves this that these those someone something everyone everything anyone anything".split(
    " ",
  ),
);
const QUESTION_WORDS = new Set(["what", "when", "where", "which", "who", "whom", "whose", "why", "how"]);
const AUXILIARIES = new Set("am is are was were be been being do does did have has had will would shall should can could may might must".split(" "));
const NUMBER_WORDS = new Set(
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million first second third fourth fifth sixth seventh eighth ninth tenth half twice once".split(
    " ",
  ),
);

// Short forms written out, so "don't" and "do not" are the same answer.
const CONTRACTIONS: Record<string, string> = {
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "can not", cannot: "can not", "won't": "will not",
  "wouldn't": "would not", "shouldn't": "should not", "couldn't": "could not", "isn't": "is not", "aren't": "are not",
  "wasn't": "was not", "weren't": "were not", "haven't": "have not", "hasn't": "has not", "hadn't": "had not",
  "mustn't": "must not", "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "it's": "it is",
  "he's": "he is", "she's": "she is", "that's": "that is", "there's": "there is", "what's": "what is", "let's": "let us",
  "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have", "i'll": "i will", "you'll": "you will",
  "he'll": "he will", "she'll": "she will", "we'll": "we will", "they'll": "they will", "it'll": "it will",
  "i'd": "i would", "you'd": "you would", "he'd": "he would", "she'd": "she would", "we'd": "we would", "they'd": "they would",
};

// Words compared without punctuation; a hyphen is a space; short forms written out.
export function dictationWords(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/-/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, ""))
    .filter(Boolean)
    .map((w) => CONTRACTIONS[w.toLowerCase()] ?? w)
    .join(" ");
}

const low = (w: string | undefined) => canonicalSpelling((w ?? "").toLowerCase());

function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// An English word in its own right (or a common form of one): "horse" for
// "house" is another word, not a typo.
function isRealWord(w: string): boolean {
  if (CEFR_WORDS[w]) return true;
  for (const end of ["s", "es", "ed", "d", "ing", "er", "est", "ly"]) if (w.endsWith(end) && CEFR_WORDS[w.slice(0, -end.length)]) return true;
  if (w.endsWith("ies") && CEFR_WORDS[w.slice(0, -3) + "y"]) return true;
  if (w.endsWith("ing") && CEFR_WORDS[w.slice(0, -3) + "e"]) return true;
  return false;
}

// Same word in another form: play/plays, walk/walked, go/going.
function sameRoot(a: string, b: string): boolean {
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  return s.length >= 2 && (l.startsWith(s) || (s.length >= 3 && l.slice(0, s.length - 1) === s.slice(0, -1)));
}

export interface CheckedOp extends WordOp {
  // true: changes the sentence (an answer with one is not right).
  important?: boolean;
  // Why it matters, in one short sentence.
  why?: string;
}

// A time or number unit (scoring v2.1 groups "half past three" or "twenty five"
// into one unit; never a spelling typo).
const TIME_UNIT = /\d[:.]\d\d|\b(am|pm|o'clock|noon|midnight|midday)\b|^(half|quarter|a quarter) |\b(past|to) /;

function category(w: string): string {
  if (TIME_UNIT.test(w)) return "time";
  if (/\s/.test(w) || /\d/.test(w)) return "number";
  if (ARTICLES.has(w)) return "article";
  if (PREPOSITIONS.has(w)) return "preposition";
  if (NEGATIONS.has(w)) return "negation";
  if (PRONOUNS.has(w)) return "pronoun";
  if (QUESTION_WORDS.has(w)) return "question";
  if (AUXILIARIES.has(w)) return "auxiliary";
  if (NUMBER_WORDS.has(w) || /^\d+$/.test(w)) return "number";
  return "word";
}

function missingWhy(word: string): string {
  switch (category(low(word))) {
    case "preposition":
      return `“${word}” shows how, where or when. Without it the sentence doesn't say the same thing.`;
    case "negation":
      return `“${word}” makes the sentence negative. Leaving it out turns the meaning around.`;
    case "pronoun":
      return `“${word}” tells us who or what. Without it the sentence is unclear.`;
    case "question":
      return `“${word}” is the question word. The question needs it.`;
    case "auxiliary":
      return `“${word}” is a helping verb the grammar of this sentence needs.`;
    case "number":
      return `“${word}” is a number. Numbers must be exact.`;
    case "time":
      return `“${word}” is a time. Times must be exact.`;
    default:
      return `“${word}” carries meaning in this sentence, so it can't be left out.`;
  }
}

// A number written in figures where the sentence has it in words ("2" for
// "two", "1st" for "first"): the same number, but dictation is written in words.
const NUMBER_VALUES: Record<string, string> = Object.fromEntries(
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty"
    .split(" ")
    .map((w, i) => [w, String(i)])
    .concat([["thirty", "30"], ["forty", "40"], ["fifty", "50"], ["sixty", "60"], ["seventy", "70"], ["eighty", "80"], ["ninety", "90"], ["hundred", "100"], ["thousand", "1000"]])
    .concat("first second third fourth fifth sixth seventh eighth ninth tenth".split(" ").map((w, i) => [w, ["1st", "2nd", "3rd"][i] ?? `${i + 1}th`])),
);
export const isFigureForWord = (word: string, said: string) => /\d/.test(said) && NUMBER_VALUES[low(word)] === low(said);

function subWhy(word: string, said: string, prev: string | undefined): string {
  const w = low(word);
  const s = low(said);
  const p = low(prev);
  if (isFigureForWord(word, said)) return `Write numbers in words in dictation: “${word}”, not “${said}”.`;
  if (sameRoot(w, s)) {
    if (p === "to") return `After “to”, use the base form “${word}”, not “${said}”.`;
    if (["he", "she", "it"].includes(p) && w.endsWith("s") && !s.endsWith("s")) return `With “${prev}”, the verb takes -s: “${word}”.`;
    if (["i", "you", "we", "they"].includes(p) && s.endsWith("s") && !w.endsWith("s")) return `With “${prev}”, the verb has no -s: “${word}”.`;
    return `“${said}” is a different form of the word. This sentence needs “${word}”.`;
  }
  switch (category(w)) {
    case "pronoun":
      return `“${said}” is a different person or thing from “${word}”.`;
    case "number":
      return `“${said}” is a different number from “${word}”.`;
    case "time":
      return `“${said}” is a different time from “${word}”.`;
    case "preposition":
      return `The sentence says “${word}”, not “${said}”. In dictation, write exactly the words you hear.`;
    case "negation":
      return `“${word}” makes the sentence negative; “${said}” changes that.`;
    default:
      return `“${said}” is a different word from “${word}” and changes the meaning.`;
  }
}

// Words that sound the same: a transcript of speech can't tell them apart.
const SOUNDS_LIKE: Record<string, string> = {
  too: "to", two: "to", "2": "to", four: "for", "4": "for", buy: "by", bye: "by", their: "there", "they're": "there",
  know: "no", write: "right", hear: "here", wear: "where", won: "one", "1": "one", sea: "see", its: "it's", whose: "who's",
  weather: "whether", flour: "flower", hour: "our", knew: "new", piece: "peace", plain: "plane", sun: "son", week: "weak",
  ate: "eight", "8": "eight", meet: "meat", road: "rode", read: "red", "3": "three", "5": "five", "6": "six", "7": "seven", "9": "nine", "10": "ten",
};
const soundKey = (w: string) => SOUNDS_LIKE[w] ?? w;

// Each difference between the sentence and the answer, marked small or
// important, with why. spoken: a transcript of speech (words that sound the
// same are not slips; there are no spelling typos).
export function checkTypedSentence(target: string, typed: string, opts: { spoken?: boolean } = {}): CheckedOp[] {
  const ops = wordDiff(dictationWords(target), dictationWords(typed)) as CheckedOp[];
  let prev: string | undefined;
  for (const o of ops) {
    if (o.op === "same") {
      prev = o.word;
      continue;
    }
    if (o.op === "missing") {
      const small = ARTICLES.has(low(o.word));
      o.important = !small;
      o.why = small ? `Small slip: the sentence uses “${o.word}” here.` : missingWhy(o.word!);
    } else if (o.op === "extra") {
      const small = ARTICLES.has(low(o.said));
      o.important = !small;
      o.why = small ? `Small slip: “${o.said}” isn't needed here.` : `“${o.said}” isn't in the sentence. Extra words change it.`;
    } else if (opts.spoken && soundKey(low(o.word)) === soundKey(low(o.said))) {
      o.important = false;
      o.why = `“${o.said}” sounds the same as “${o.word}”, so it is fine in a spoken answer.`;
    } else if (opts.spoken && isFigureForWord(o.word!, o.said!)) {
      // Speech recognition writes a spoken number as figures ("eighteen" heard
      // as "18"). The learner said the right word, so it is not a slip.
      o.important = false;
      o.why = `“${o.said}” is how speech recognition writes “${o.word}”, so it is fine in a spoken answer.`;
    } else {
      const w = low(o.word);
      const s = low(o.said);
      const articles = ARTICLES.has(w) && ARTICLES.has(s);
      const typo = w.length >= 5 && s.length >= 4 && editDistance(w, s) <= 1 && !isRealWord(s) && category(w) === "word";
      o.important = !(articles || typo);
      o.why = articles ? `Small slip: the sentence uses “${o.word}”, not “${o.said}”.` : typo ? `Small slip: check the spelling of “${o.word}”.` : subWhy(o.word!, o.said!, prev);
    }
    if (o.op !== "extra") prev = o.word;
  }
  return ops;
}

// Important slips against the closest of several right sentences (a sentence
// can be built more than one way); 0 when one matches.
export function importantSlips(targets: string[], said: string, opts: { spoken?: boolean } = {}): number {
  const counts = targets.filter((t) => t.trim()).map((t) => checkTypedSentence(t, said, opts).filter((o) => o.important).length);
  return counts.length ? Math.min(...counts) : 0;
}

// The sentence(s) an exact-answer question expects, for the slip check.
// Empty for questions answered in the learner's own words.
export function exactTargets(itemTypeId: string, answerSet: unknown, content: unknown): string[] {
  const a = (answerSet ?? {}) as Record<string, unknown>;
  const c = (content ?? {}) as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  if (itemTypeId === "repeats" || itemTypeId === "dictation") return [s(a.exact)].filter(Boolean);
  if (itemTypeId === "reading") return [s(a.exact) || s(c.text)].filter(Boolean);
  if (itemTypeId === "typing") return [s(c.text)].filter(Boolean);
  if (itemTypeId === "sentence_builds") return [s(a.correct), ...(Array.isArray(a.alternates) ? a.alternates.map(s) : [])].filter(Boolean);
  return [];
}

// A score with an important slip is kept just under the pass mark: partial
// points, but not right (user, 24 Nov 2026: "nothing should be mistaken like this").
export function capForImportantSlips(score: number, bar: number, important: number): number {
  return important > 0 ? Math.min(score, Math.max(0, Math.round((bar - 0.01) * 100) / 100)) : score;
}

// A typed sentence's score: each slip costs 1.5 words' worth (so one small
// slip still meets the pass bar for sentences of the usual length), and any
// important slip keeps it just under the bar: partial points, but not right.
export function dictationResult(exact: string, typed: string, bar: number): { score: number; ops: CheckedOp[]; important: number } {
  const ops = checkTypedSentence(exact, typed);
  const d = diffSummary(ops);
  const words = Math.max(1, dictationWords(exact).split(" ").filter(Boolean).length);
  let score = Math.max(0, Math.round((1 - (1.5 * (d.substituted + d.missing + d.extra)) / words) * 100) / 100);
  const important = ops.filter((o) => o.important).length;
  score = capForImportantSlips(score, bar, important);
  return { score, ops, important };
}

// Tips on full stops, question marks and capital letters for a typed
// sentence. Never part of the mark.
export function punctuationTips(target: string, typed: string): string[] {
  const t = target.trim();
  const y = typed.trim();
  if (!t || !y) return [];
  const tips: string[] = [];
  const end = t.slice(-1);
  if (end === "." && !/[.!?]$/.test(y))
    tips.push("End the sentence with a full stop (.). A full stop shows where a sentence finishes, so the reader knows one idea is complete.");
  if (end === "?" && !y.endsWith("?")) tips.push("End a question with a question mark (?), not a full stop.");
  const tFirst = t.match(/[A-Za-z]/)?.[0];
  const yFirst = y.match(/[A-Za-z]/)?.[0];
  if (tFirst && yFirst && tFirst === tFirst.toUpperCase() && yFirst !== yFirst.toUpperCase())
    tips.push(`Start a sentence with a capital letter: “${y.match(/[A-Za-z]+/)?.[0].replace(/^./, (c) => c.toUpperCase())}”, not “${y.match(/[A-Za-z]+/)?.[0]}”.`);
  if (/(^|[^A-Za-z'])I([^A-Za-z']|$)/.test(t) && /(^|[^A-Za-z'])i([^A-Za-z']|$)/.test(y)) tips.push("Always write “I” (meaning yourself) as a capital letter.");
  return tips;
}
