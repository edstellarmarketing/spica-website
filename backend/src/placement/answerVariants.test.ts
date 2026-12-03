// Scoring v2.1 (26 Nov 2026): names, numbers and times said another way, and
// Sentence Completion context answers. Each switch off must give the
// scoring before that day.
import { afterEach, describe, expect, it } from "vitest";
import { answerVariantFlags, sameName, setAnswerVariantFlags } from "./answerVariants.js";
import { checkTypedSentence, importantSlips, dictationResult } from "./dictationCheck.js";
import { gradeAttempt } from "./grading.js";
import { saidWordForWord, wordDiff } from "../reports/wordDiff.js";

const ALL_ON = { names: true, numbers: true, times: true, contextAnswers: true };
afterEach(() => setAnswerVariantFlags(ALL_ON));

const slips = (target: string, said: string, spoken = false) => importantSlips([target], said, { spoken });
const right = (exact: string, typed: string, bar = 0.65) => {
  const r = dictationResult(exact, typed, bar);
  return r.important === 0 && r.score >= bar;
};

describe("numbers", () => {
  it("accepts ordinals in figures or words", () => {
    expect(slips("The meeting is on the thirtieth of June.", "The meeting is on the 30th of June.")).toBe(0);
    expect(slips("The meeting is on the 30th of June.", "the meeting is on the thirtieth of june")).toBe(0);
    expect(slips("She came twenty-first in the race.", "She came 21st in the race")).toBe(0);
  });
  it("accepts compound numbers, hundreds and thousands", () => {
    expect(slips("It costs twenty-five dollars.", "It costs 25 dollars")).toBe(0);
    expect(slips("About one hundred and five people came.", "About 105 people came")).toBe(0);
    expect(slips("The hall holds 1,000 people.", "The hall holds one thousand people")).toBe(0);
    expect(slips("The hall holds 1,000 people.", "The hall holds 1000 people")).toBe(0);
  });
  it("accepts years said in two parts", () => {
    expect(slips("He was born in 1995.", "He was born in nineteen ninety-five")).toBe(0);
  });
  it("still marks a different number", () => {
    expect(slips("It costs twenty-five dollars.", "It costs 35 dollars")).toBe(1);
    expect(slips("The meeting is on the thirtieth of June.", "The meeting is on the 13th of June")).toBe(1);
    expect(slips("It costs twenty-five dollars.", "It costs twenty dollars")).toBe(1);
  });
  it("doesn't cost marks: the answer is right", () => {
    expect(right("We need thirty chairs for the meeting.", "We need 30 chairs for the meeting.")).toBe(true);
  });
  it("spoken answers too (speech recognition writes figures)", () => {
    expect(slips("The train leaves from platform nineteen.", "the train leaves from platform 19", true)).toBe(0);
    expect(saidWordForWord("repeats", { exact: "I have three brothers." }, {}, "I have 3 brothers")).toBe(true);
  });
});

describe("times", () => {
  it("accepts clock and spoken forms of the same time", () => {
    expect(slips("The film starts at half past three.", "The film starts at 3:30")).toBe(0);
    expect(slips("The film starts at 3:30.", "The film starts at three thirty")).toBe(0);
    expect(slips("The film starts at 3:30.", "The film starts at 3.30 pm")).toBe(0);
    expect(slips("The shop opens at quarter to nine.", "The shop opens at 8:45")).toBe(0);
    expect(slips("We met at ten past five.", "We met at 5:10")).toBe(0);
    expect(slips("Lunch is at noon.", "Lunch is at 12:00 pm")).toBe(0);
    expect(slips("Come at three o'clock.", "Come at 3:00")).toBe(0);
    expect(slips("Come at three o'clock.", "Come at 3 o'clock")).toBe(0);
    expect(slips("Come at three.", "Come at 3:00")).toBe(0);
  });
  it("matches 24-hour and 12-hour forms when only one says am or pm", () => {
    expect(slips("The train leaves at 15:30.", "The train leaves at 3:30")).toBe(0);
    expect(slips("The train leaves at 3:30 pm.", "The train leaves at 15:30")).toBe(0);
  });
  it("still marks a different time, or am for pm", () => {
    expect(slips("The film starts at half past three.", "The film starts at 3:15")).toBe(1);
    expect(slips("The film starts at 3:30 pm.", "The film starts at 3:30 am")).toBe(1);
    expect(slips("The shop opens at quarter to nine.", "The shop opens at quarter past nine")).toBe(1);
  });
  it("the report lists no mistake for a time read as figures (Deepesh, 25 Nov)", () => {
    const target = "The city library is open from nine in the morning until eight at night.";
    const said = "The city library is open from 9:00 in the morning until 8:00 at night.";
    expect(slips(target, said, true)).toBe(0);
    expect(checkTypedSentence(target, said, { spoken: true }).filter((o) => o.op !== "same")).toEqual([]);
  });
  it("leaves plain numbers alone", () => {
    expect(slips("I bought two to three kilos.", "I bought 2 to 3 kilos")).toBe(0);
    expect(slips("I bought two to three kilos.", "I bought 2 to 4 kilos")).toBe(1);
  });
});

describe("names", () => {
  it("accepts a name spelled or heard another way", () => {
    expect(sameName("Catherine", "Katherine")).toBe(true);
    expect(sameName("John", "Jon")).toBe(true);
    expect(sameName("Stephen", "Steven")).toBe(true);
    expect(sameName("Priya", "Pria")).toBe(true);
    expect(slips("Yesterday Catherine called her brother.", "Yesterday Katherine called her brother")).toBe(0);
    expect(slips("Ask Mr Thompson about the report.", "ask Mr Thomson about the report", true)).toBe(0);
  });
  it("still marks a different name", () => {
    expect(sameName("John", "Mary")).toBe(false);
    expect(sameName("Sam", "Tom")).toBe(false);
    expect(slips("Yesterday John called his brother.", "Yesterday Mary called his brother")).toBe(1);
  });
  it("only for names: an everyday word is still compared as before", () => {
    expect(slips("The house is near the river.", "The horse is near the river")).toBe(1);
  });
});

describe("Sentence Completion context answers", () => {
  const set = { acceptable_answers: ["misrepresented"], context_answers: ["represented"] };
  it("accepts a reviewed context answer", async () => {
    expect((await gradeAttempt("sentence_completion", set, {}, "B2", null, "represented")).correct).toBe(true);
    expect((await gradeAttempt("sentence_completion", set, {}, "B2", null, "misrepresented")).correct).toBe(true);
    expect((await gradeAttempt("sentence_completion", set, {}, "B2", null, "presented")).correct).toBe(false);
  });
  it("accepts a number in another form", async () => {
    const n = { acceptable_answers: ["thirtieth"] };
    expect((await gradeAttempt("sentence_completion", n, {}, "A2", null, "30th")).correct).toBe(true);
  });
});

describe("each switch off restores the rule before 26 Nov 2026", () => {
  it("numbers off", () => {
    setAnswerVariantFlags({ numbers: false });
    expect(slips("It costs twenty-five dollars.", "It costs 25 dollars")).toBeGreaterThan(0);
  });
  it("times off (numbers on)", () => {
    setAnswerVariantFlags({ times: false });
    expect(slips("The film starts at half past three.", "The film starts at 3:30")).toBeGreaterThan(0);
  });
  it("names off", () => {
    setAnswerVariantFlags({ names: false });
    expect(slips("Yesterday John called his brother.", "Yesterday Jon called his brother")).toBe(1);
    setAnswerVariantFlags({ names: true });
    expect(slips("Yesterday John called his brother.", "Yesterday Jon called his brother")).toBe(0);
  });
  it("context answers off", async () => {
    setAnswerVariantFlags({ contextAnswers: false });
    const set = { acceptable_answers: ["misrepresented"], context_answers: ["represented"] };
    expect((await gradeAttempt("sentence_completion", set, {}, "B2", null, "represented")).correct).toBe(false);
  });
  it("all off: word diff is the old one", () => {
    setAnswerVariantFlags({ names: false, numbers: false, times: false, contextAnswers: false });
    expect(wordDiff("It is 3:30 now", "It is 3:30 now").length).toBe(5);
    expect(answerVariantFlags()).toEqual({ names: false, numbers: false, times: false, contextAnswers: false });
  });
});
