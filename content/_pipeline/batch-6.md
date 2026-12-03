# Batch 6: English Levels pages

Run 2 December 2026, hands-free. All six stages ran for each page, and every stage decision was pre-approved by the user in chat on 2 December 2026. Each page has four files in `content/<slug>/`: `<slug>-research.html`, `content.md`, `check-results.txt` and `<slug>.html`.

## Pages and final checks

| Slug | URL | Final primary keyword | Flesch (lowest section) | Avg sentence | Density (uses) | Title / meta | Words | Secondary keywords (uses) |
|---|---|---|---|---|---|---|---|---|
| levels | /levels | CEFR English levels | 72.6 (56.9) | 10.1 | 0.86% (3) | 46 / 153 | 1,047 | English levels A1 to C2 1 · CEFR levels explained 1 · English proficiency levels 1 · what is my English level 1 |
| levels.a1 | /levels/a1 | A1 English level | 78.8 (64.2) | 10.0 | 0.80% (3) | 50 / 144 | 1,122 | A1 beginner English 1 · what is A1 level English 1 · A1 vs A2 1 · A1 level test 1 |
| levels.a2 | /levels/a2 | A2 English level | 78.1 (67.8) | 10.0 | 0.81% (3) | 54 / 152 | 1,105 | A2 elementary English 1 · what is A2 level English 1 · A2 vs B1 1 · A2 English for work 1 |
| levels.b1 | /levels/b1 | B1 English level | 80.0 (69.5) | 10.2 | 0.81% (3) | 53 / 146 | 1,117 | B1 intermediate English 1 · what is B1 level English 1 · B1 vs B2 1 · B1 English for jobs 1 |
| levels.b2 | /levels/b2 | B2 English level | 77.7 (66.3) | 10.3 | 0.81% (3) | 55 / 149 | 1,115 | what is B2 level English 1 · B2 upper intermediate 1 · B2 English for jobs 1 · B2 vs C1 1 · B2 level test 1 |
| levels.c1 | /levels/c1 | C1 English level | 79.0 (64.1) | 10.5 | 0.83% (3) | 52 / 149 | 1,089 | C1 advanced English 1 · what is C1 level English 1 · C1 vs C2 1 · C1 English at work 1 |
| levels.c2 | /levels/c2 | C2 English level | 76.5 (64.0) | 9.9 | 0.90% (3) | 57 / 149 | 1,004 | C2 proficient English 1 · what is C2 level English 1 · highest English level 1 · C2 level certificate 1 |
| levels.score-comparison | /levels/score-comparison | CEFR to IELTS | 86.5 (72.4) | 10.9 | 0.97% (4) | 53 / 146 | 1,242 | IELTS to CEFR 1 · TOEFL score to CEFR 1 · Duolingo English Test CEFR 1 · English test score comparison 1 |

Every page meets every target. The primary keyword is in the title, meta, H1, answer block and one H2, and no page has a sentence over 25 words. All eight pages parse cleanly, have one H1, and carry 4 valid JSON-LD blocks: Organization, BreadcrumbList, WebPage and FAQPage. Every Sign in link points to `https://spica.edstellar.com/app/login`. None of the pages has a draft banner.

**Checker note (the six level pages):** `content_check.py` reports `first_100_words` as "--" for "A1 English level" … "C2 English level", but the keyword is there. The script's word pattern is letters-only, so it splits "A1" into "A" + "1", and no phrase with a CEFR code can ever match its first-100-words test. A manual check confirms the keyword is in the H1 and in the first sentence of the answer block, within the first 20 words of the main content. Density and counts are not affected. This is recorded in each page's stage 5. Fixing the script, for example by adding `[A-Za-z]+\d` to `WORD_RE`, would help later batches. It was not changed here.

## Keywords

All primaries are unchanged from `keyword-register.md`, and none collides with another page or with the home page. `/tests/level-tests` keeps "CEFR level test" and `/understanding-your-score` keeps "English test score meaning". The level pages use "[level] level test" only once each, as a long-tail secondary that links to `/tests/level-tests`. No paid SEO tool was available, so volumes are unknown. Check them in Google Keyword Planner (US).

## Shared research

- **Stage 3:** one competitor read is shared by `/levels` and all six level pages, and it is noted in each report. The providers read were EF SET (B2 page and CEFR hub), Tracktest, ABA English and Tandem. British Council timed out, so it was read from search snippets only. The score-comparison page has its own stage 3: IELTS, ETS, Duolingo, Tracktest and EF SET.
- **Stage 2:** 16 searches for the hub and the six levels, and 4 for the score-comparison page.

## Sources for the score mappings (score-comparison page and each level page's score row)

- **IELTS:** the "IELTS and the CEFR" page on ielts.org. The chart image was downloaded and read: B1 4–5, B2 5.5–6.5, C1 7–8, C2 8.5–9. Bands 5, 6.5 and 8 are borderline. A1 and A2 are below the chart.
- **TOEFL iBT:** the 1–6 scale in effect from 21 January 2026, from the ETS report "A banded score scale for the TOEFL iBT test" (April 2026, Tables 6–7) and the ETS help article. The mapping is 6 = C2, 5–5.5 = C1, 4–4.5 = B2, 3–3.5 = B1, 2–2.5 = A2 and 1–1.5 = A1. The 0–120 column is built from the band starts in Table 6.
- **Duolingo English Test:** the DET Scoring Guide for Teachers (2026), section 2.4. The ranges are C2 155–160, C1 130–150, B2 100–125, B1 60–95 and A1–A2 10–55.
- An "approximate" caveat appears on every page that shows these numbers. Every one of those pages also states that Spica scores are not equivalent to IELTS, TOEFL or Duolingo scores, are not accepted in place of them, and that Spica is not a visa test.

## Browser check (port 8806)

All eight pages were checked at 1440 and 390 widths in Playwright, served with `python -m http.server 8806`. None scrolls horizontally, and the JSON-LD parses in the browser. Screenshots of `/levels`, `/levels/b2` and `/levels/score-comparison` were reviewed. One fix was made: `scroll-margin-top`, so anchor links land below the sticky header. The server was stopped and `.playwright-mcp/` deleted. The only console error is a missing favicon on the local server.

## Placeholders left

None. These pages have no client logos, quotes, statistics or prices.

## Decisions for the business (before go-live)

1. **TOEFL source link.** ETS's public `compare-scores` page did not load (HTTP header overflow), so the TOEFL figures come from the ETS April 2026 report PDF. That PDF is publicly hosted on ets.org, but its footer carries a "confidential" notice. Check the TOEFL numbers against ETS's public page, and swap the link if needed.
2. **Legal/brand review of `/levels/score-comparison`.** The page names IELTS, TOEFL and Duolingo, which are trademarks. Confirm the comparison wording and keep the caveat.
3. **Review cadence.** Re-check the IELTS, ETS and Duolingo mappings about every 6 months, because all three say their alignments may change.
4. **Certificate validity on Level Tests.** The B2 and C2 pages say a certificate is valid for 12 months, can be extended, or can be made valid for life. This follows the home build's general certificate facts. Confirm it also applies to level certificates.
5. **New route.** `/levels/score-comparison` doesn't exist in the Next.js site yet. Add `website/app/(site)/levels/score-comparison/page.tsx` and a link in `pages.ts`. The level pages and the hub port to the existing `levels/[level]/page.tsx` and `levels/page.tsx`.
6. **General.** Add a social share image (1200×630) and a favicon, and confirm keyword volumes in Keyword Planner.

## Notes

- The level facts (names, Spica ranges, summaries, can-do lines and work tasks) are copied from `website/lib/levels.ts` and `levelExtras.ts`, with British spellings changed to US English ("Recognize", "specialized"). The Level Test facts come from `tests.ts`.
- Duplicate content was kept low. The pages share their structure, but their H2s, FAQs, work notes, comparison notes and next-step copy are all different. A sentence-level check across the eight pages found repeats only in the required caveat and in a few short facts such as the pass marks.
- The C2 page compares C2 with native-speaker ability instead of with a next level. It paraphrases the Council of Europe position that C2 does not imply native-speaker competence.
- Nothing was written to ArtifactData and nothing was published.
