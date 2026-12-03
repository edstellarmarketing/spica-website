import { BANDS } from "@/components/report/ScoreReport";

// The overall Spica score (10-90) of a saved result, worked out as the server
// does (levels.ts overallFromSkills): each skill's score from its level's band
// and its share right, then the mean of the skills. The overall level is this
// score's band, so showing it next to the level explains a level that looks
// low or high for the percentage. null when the result has no skill levels.
// One skill's Spica score: its level's band, placed within it by the share right.
export function skillSpicaScore(level: string | null | undefined, percent: number | null | undefined): number | null {
  const band = BANDS.find((b) => b.level === level);
  if (!band) return null;
  const p = Math.max(0, Math.min(100, percent ?? 50)) / 100;
  return Math.round(band.min + (band.max - band.min) * p);
}

export function overallSpicaScore(r: { skillLevels?: Record<string, string> | null; skillPercents?: Record<string, number | null> | null } | null | undefined): number | null {
  if (!r?.skillLevels) return null;
  const scores: number[] = [];
  for (const [skill, level] of Object.entries(r.skillLevels)) {
    const s = skillSpicaScore(level, r.skillPercents?.[skill]);
    if (s !== null) scores.push(s);
  }
  return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
}
