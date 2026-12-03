# Batch 1: Tests pages

Run 2 December 2026, hands-free (all stage decisions pre-approved by the user in chat). Six stages per page, four files per page in `content/<slug>/`: `<slug>-research.html`, `content.md`, `check-results.txt`, `<slug>.html`.

## Pages

| Slug | URL | Final primary keyword | Flesch (lowest section) | Avg sentence | Primary density | Placement | Title / meta | Words | Placeholders / open items |
|---|---|---|---|---|---|---|---|---|---|
| tests | /tests | online English tests | 79.2 (72.1) | 9.6 | 0.64 % (3 uses) | all OK | 47 / 151 | 1397 | None in the copy; prices without figures |
| free-english-test | /free-english-test | free English level test | 83.2 (69.4) | 9.6 | 1.14 % (3 uses) | all OK | 44 / 131 | 1055 | Sign-up URL; free-test length (not stated); free-test proctoring; “results within minutes” for the free test |
| tests.english-4-skills-essentials | /tests/english-4-skills-essentials | 4 skills English test | 79.1 (67.3) | 10.1 | 1.23 % (4 uses) | all OK | 46 / 150 | 1296 | Sign-up URL; /samples link (planned page); sample audio file |
| tests.professional-english | /tests/professional-english | business English test | 76.1 (65.1) | 9.4 | 1.16 % (5 uses) | all OK | 47 / 143 | 1293 | Sign-up URL; sample audio file |
| tests.speaking-and-listening | /tests/speaking-and-listening | English speaking test online | 76.3 (62.5) | 9.7 | 1.36 % (4 uses) | all OK | 47 / 152 | 1173 | Sign-up URL; sample audio file |
| tests.writing | /tests/writing | English writing test online | 75.0 (60.2) | 9.3 | 1.04 % (3 uses) | all OK | 53 / 138 | 1152 | Sign-up URL; sample audio file |
| tests.english-placement | /tests/english-placement | English placement test online | 77.2 (70.3) | 10.1 | 0.98 % (3 uses) | all OK | 49 / 148 | 1226 | Sign-up URL; sample audio file; education price shown as “ask for a quote” (15% only if prices on) |
| tests.level-tests | /tests/level-tests | CEFR level test | 82.3 (74.8) | 9.3 | 0.7 % (3 uses) | all OK | 51 / 134 | 1279 | Sign-up URL; sample audio file; whether the level certificate has the code/QR check; Level Test proctoring |
| tests.prep | /tests/prep | English test practice | 86.7 (73.7) | 9.9 | 1.16 % (4 uses) | all OK | 51 / 138 | 1038 | Sign-up URL; prep prices only if prices on |

Every page: one H1, 0 sentences over 25 words, every secondary keyword used 1–2 times, 4 JSON-LD blocks that parse as JSON (Organization, BreadcrumbList, FAQPage + ItemList / HowTo / Service), HTML tag balance clean, “Last updated: 2 December 2026”, Sign in → `https://spica.edstellar.com/app/login`, no draft banner.

## Keyword changes vs the register

None. Every page kept its starting primary from `keyword-register.md`. Notes:

- `/tests/level-tests`: the title uses the singular “CEFR Level Test” so the exact phrase matches (the Q2 draft title said “Level Tests”).
- `/tests/prep`: “spoken English test practice” is a secondary and contains the primary, so it is used once to keep density under 1.5 %.
- Phrases owned by other pages appear only as link text: compare English tests (/compare), pre-employment English test, BPO English test, English assessment for employees, English test for language schools, test my English level.

## Shared research

- Stage 2: 26 standard WebSearch calls across the batch, shared where topics overlap (tests hub / free test / 4 skills share one pool; speaking test / prep share the spoken-test searches). No paid SEO tool: volumes unknown, check the nine primaries in Google Keyword Planner (US).
- Stage 3: 4 web-fetch passes read 36 provider pages (31 readable). Pools: tests hub + free test + 4 skills (Tracktest, EF SET, Cambridge Skills Test, LanguageCert, Pearson Versant store, British Council, Preply, Strømmen); business (Linguaskill Business, iMocha, EnglishScore, Wall Street English); speaking (Tracktest, Mettl, Harver, SmallTalk2Me, Berlitz, iMocha, Versant practice); writing (Tracktest, Mettl, JobCannon, Canditech); placement (Pearson Level Test, Versant Placement, Tracktest schools, Cambridge Schools); level (Tracktest certificate, LanguageCert B2, Tandem); prep (Tracktest mock and prep, EF practice, Versant practice). Unreadable: Berlitz (2), Kaplan (redirect), Oxford Test of English (403 / DNS), EduSynch (404).
- Browser check (Playwright, port 8801): `/tests` and `/free-english-test` at 1440 and 390 px, no horizontal scroll, JSON-LD parses, only a missing favicon in the console. Two shell fixes made and applied to all pages: 4-card rows use a 2/4-column grid, and the hero pause button moves to the top right on phones. Server stopped and `.playwright-mcp/` deleted.

## Decisions for the business

1. **Test names vs Pearson Versant (legal).** Pearson sells “Versant 4 Skills Essential Test” (70 questions, ~30 min, 10–90 scale), “Versant English Speaking and Listening Test”, “Versant Professional English Test”, “Versant English Placement Test” and “Versant Writing Test”. Spica's names (and several task names and formats) closely match. Ask legal whether the names can stay before launch; renaming later costs SEO.
2. **Show prices?** `SHOW_PRICES` is false, so the pages name the options (free, real test, Preparation + test, Full access, credits, pilot) without figures. Competitors on these results show prices (EF SET free, Pearson $15 practice, SmallTalk2Me $10, LanguageCert).
3. **Sign-up URL.** Pages use `https://spica.edstellar.com/app/signup` (same pattern as the sign-in URL in the brief). `site.ts` still points to the Vercel app. Confirm.
4. **Free level test facts.** Confirm its length (every competitor states one), which test it is, whether it is proctored, and whether results come within minutes. The page states none of these until confirmed.
5. **Level Test certificate.** Confirm whether the level certificate has the same code / QR check as other certificates, and whether Level Tests are proctored (the current site says “Same rules for everyone” and checks only microphone, speakers and connection).
6. **Sample audio and /samples.** Pages link to `/samples/*.mp3` (samples.ts) and to `/samples` (a planned page). Ship both or swap the link for the app's sample report.
7. **Port to Next.js** with the same copy, headings and JSON-LD; add a favicon and a 1200×630 share image.
