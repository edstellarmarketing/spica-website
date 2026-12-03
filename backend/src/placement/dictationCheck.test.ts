import { describe, expect, it } from "vitest";
import { checkTypedSentence, dictationResult, punctuationTips } from "./dictationCheck.js";
import { answerVariantFlags, setAnswerVariantFlags } from "./answerVariants.js";

// Runs a check with every scoring v2.1 switch off (the scoring before 26 Nov 2026).
function withVariantsOff(f: () => void) {
  const saved = answerVariantFlags();
  setAnswerVariantFlags({ names: false, numbers: false, times: false, contextAnswers: false });
  try {
    f();
  } finally {
    setAnswerVariantFlags(saved);
  }
}

const A1 = 0.6;
const right = (exact: string, typed: string) => {
  const r = dictationResult(exact, typed, A1);
  return r.important === 0 && r.score >= A1;
};

describe("typed sentences: small and important slips", () => {
  it("a missing preposition is important, even in a short sentence", () => {
    expect(right("We go to school by bus.", "We go to school bus")).toBe(false);
    const op = checkTypedSentence("We go to school by bus.", "We go to school bus").find((o) => o.op === "missing")!;
    expect(op.important).toBe(true);
    expect(op.why).toContain("how, where or when");
  });
  it("partial points stay, just under the pass mark", () => {
    const r = dictationResult("We go to school by bus.", "We go to school bus", A1);
    expect(r.score).toBe(0.59);
  });
  it("a missing article is a small slip", () => {
    expect(right("She has a small dog.", "She has small dog")).toBe(true);
  });
  it("a one-letter typo in a longer word is a small slip, but another real word is not", () => {
    expect(right("He likes football very much.", "He likes footbal very much")).toBe(true);
    expect(right("They live in a big house.", "They live in a big horse")).toBe(false);
  });
  it("a wrong word form is important, with the grammar reason", () => {
    const ops = checkTypedSentence("He likes to play football.", "He likes to plays football");
    const sub = ops.find((o) => o.op === "sub")!;
    expect(sub.important).toBe(true);
    expect(sub.why).toBe("After “to”, use the base form “play”, not “plays”.");
  });
  it("a missing 'not' is important", () => {
    expect(right("I do not like tea.", "I do like tea")).toBe(false);
  });
  it("short and full forms, hyphens and punctuation are not slips", () => {
    expect(dictationResult("I don't like tea.", "i do not like tea", A1).score).toBe(1);
    expect(dictationResult("A follow-up email.", "a follow up email", A1).score).toBe(1);
  });
  it("an extra word that isn't an article is important", () => {
    expect(right("He likes to play football.", "He likes to play football baaalll")).toBe(false);
  });
});

describe("punctuation tips (never part of the mark)", () => {
  it("full stop, question mark, capital letter and I", () => {
    expect(punctuationTips("We go to school by bus.", "we go to school by bus")).toHaveLength(2);
    expect(punctuationTips("Where do you live?", "Where do you live.")[0]).toContain("question mark");
    expect(punctuationTips("I like tea.", "i like tea.").some((t) => t.includes("“I”"))).toBe(true);
    expect(punctuationTips("We go to school by bus.", "We go to school by bus.")).toHaveLength(0);
  });
});

describe("spoken and other exact answers", () => {
  it("a spoken number written as figures by speech recognition is not a slip (typed dictation still is)", async () => {
    const { importantSlips } = await import("./dictationCheck.js");
    const target = "In practice, eighteen months later the board reversed its decision.";
    expect(importantSlips([target], "in practice 18 months later the board reversed its decision", { spoken: true })).toBe(0);
    // Scoring v2.1 (26 Nov 2026): typed figures are accepted too ...
    expect(importantSlips([target], "in practice 18 months later the board reversed its decision")).toBe(0);
    // ... and with the numbers switch off, typed dictation asks for words again (the rule before).
    withVariantsOff(() => expect(importantSlips([target], "in practice 18 months later the board reversed its decision")).toBe(1));
    expect(importantSlips([target], "in practice 19 months later the board reversed its decision", { spoken: true })).toBe(1);
  });
  it("words that sound the same are not slips in a spoken answer", async () => {
    const { importantSlips } = await import("./dictationCheck.js");
    expect(importantSlips(["I want to buy two books."], "I want too by to books", { spoken: true })).toBe(0);
    expect(importantSlips(["We go to school by bus."], "we go to school bus", { spoken: true })).toBe(1);
  });
  it("sentence builds: the closest right sentence counts", async () => {
    const { importantSlips } = await import("./dictationCheck.js");
    expect(importantSlips(["Yesterday I went home.", "I went home yesterday."], "I went home yesterday", { spoken: true })).toBe(0);
  });
  it("capped score stays under the pass mark", async () => {
    const { capForImportantSlips } = await import("./dictationCheck.js");
    expect(capForImportantSlips(0.9, 0.7, 1)).toBe(0.69);
    expect(capForImportantSlips(0.9, 0.7, 0)).toBe(0.9);
  });
});

describe("numbers in figures", () => {
  it("accepts figures for words (scoring v2.1)", () => {
    const ops = checkTypedSentence("I have two sisters.", "I have 2 sisters");
    expect(ops.every((o) => o.op === "same")).toBe(true);
  });
  it("with the numbers switch off: says to write the number in words, and still counts it (the rule before 26 Nov 2026)", () => {
    withVariantsOff(() => {
      const ops = checkTypedSentence("I have two sisters.", "I have 2 sisters");
      const slip = ops.find((o) => o.op !== "same" && o.important);
      expect(slip?.why).toBe("Write numbers in words in dictation: “two”, not “2”.");
    });
  });
  it("keeps a different number a different number", () => {
    const ops = checkTypedSentence("I have two sisters.", "I have 3 sisters");
    expect(ops.find((o) => o.important)?.why).toBe("“3” is a different number from “two”.");
  });
});
