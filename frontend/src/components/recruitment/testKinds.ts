import type { TestKind } from "@/api/recruitment";
import { tr } from "@/i18n/tr";

export const TEST_KIND_LABEL: Record<TestKind, () => string> = {
  placement: () => tr("English placement test (adaptive)"),
  fourSkills: () => tr("Four skills test"),
  speakingListening: () => tr("Speaking and listening test"),
  writing: () => tr("Writing test"),
  professional: () => tr("Professional English test"),
};

// The test itself (the question timers), without the checks before it.
// Typical to the longest the timers allow (25 Nov 2026; the catalogue has the same).
export const TEST_MINUTES: Record<TestKind, string> = { placement: "40–75", fourSkills: "30–50", speakingListening: "20–35", writing: "30–50", professional: "45–70" };
