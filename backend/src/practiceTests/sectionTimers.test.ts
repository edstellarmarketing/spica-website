// Section timers (26 Nov 2026): time on a section's start screen doesn't count
// against the test, up to 10 minutes.
import { describe, expect, it } from "vitest";
import { PART_INTRO_SECONDS, SECTION_BREAK_CAP_SECONDS, sectionBreakCredit } from "./modes.js";

const at = (s: number) => new Date(Date.UTC(2026, 10, 26, 10, 0, s));

describe("section break credit", () => {
  it("adds nothing for the reading time the test already allows", () => {
    expect(sectionBreakCredit(at(0), at(PART_INTRO_SECONDS))).toBe(0);
    expect(sectionBreakCredit(at(0), at(5))).toBe(0);
  });
  it("adds the extra time on the start screen", () => {
    expect(sectionBreakCredit(at(0), at(PART_INTRO_SECONDS + 200))).toBe(200);
  });
  it("adds at most 10 minutes", () => {
    expect(SECTION_BREAK_CAP_SECONDS).toBe(600);
    expect(sectionBreakCredit(at(0), at(3 * 3600))).toBe(600);
  });
});
