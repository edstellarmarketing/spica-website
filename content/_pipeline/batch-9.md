# Batch 9: Resources and the Compare pages

Run 2 December 2026, hands-free. All stage decisions were pre-approved by the user in chat on 2 December 2026. Each page has four files in `content/<slug>/`: `<slug>-research.html`, `content.md`, `check-results.txt` and `<slug>.html`.

## Pages

| Slug | URL | Final primary keyword | Flesch (lowest section) | Density | Title / meta | Words | Placeholders left |
|---|---|---|---|---|---|---|---|
| resources | /resources | English test resources (**changed**) | 81.1 (75.6) | 1.29% | 52 / 139 | 696 | none |
| faq | /faq | Spica English test FAQ | 80.7 (65.1) | 1.03% | 54 / 144 | 1,160 | none |
| compare | /compare | compare English tests | 82.3 (75.4) | 1.19% | 56 / 149 | 1,009 | none |
| compare.spica-vs-versant | /compare/spica-vs-versant | Versant alternative | 78.0 (71.2) | 0.72% | 56 / 152 | 1,117 | [Spica result time: needs confirming] |
| compare.duolingo-english-test-alternative | /compare/duolingo-english-test-alternative | Duolingo English Test alternative | 73.6 (69.8) | 1.13% | 55 / 153 | 1,064 | [Spica result time: needs confirming] |
| compare.pipplet-alternative | /compare/pipplet-alternative | Pipplet alternative | 80.9 (66.7) | 1.00% | 53 / 148 | 997 | [Spica result time: needs confirming] |
| compare.english-tests | /compare/english-tests | best English test for employers | 77.8 (70.5) | 1.26% | 57 / 149 | 1,189 | none |

Every page: primary keyword in the title, meta, H1, first 100 words and one H2 (all OK). Every secondary is used 1–3 times. Average sentence length is 7.3–9.4 words, with no sentence over 25 words. Each page has one H1, breadcrumbs with BreadcrumbList, and Organization, BreadcrumbList, WebPage/CollectionPage and FAQPage JSON-LD. All JSON-LD is valid JSON, the HTML parses cleanly and all internal links are in the hierarchy. Sign in points to `https://spica.edstellar.com/app/login`, there is no draft banner, and "Last updated: 2 December 2026" is shown.

Browser check (Playwright, port 8809): `/compare/english-tests` and `/faq` at 1440 and 390 px showed no horizontal page scroll. The wide tables scroll inside their own box. The server was stopped and the Playwright files were deleted.

## Keyword change

- **/resources: "English assessment resources" → "English test resources".** The exact search for the old phrase returns K-12 curriculum and classroom-assessment sites (Twinkl, NZQA, NSW Education, QCAA), so the intent is wrong. "English test resources" returns test providers' resource hubs (ETS TOEIC, Pearson Versant, Cambridge). It collides with no other page in the register. The old phrase is kept once as a variant.
- All other register keywords are unchanged. /compare/duolingo-english-test-alternative keeps "Duolingo English Test alternative" and adds "for Employers" in the title, because the bare phrase also draws students.

## Shared research

- The five compare pages share one stage-3 read of six vendor comparison pages: SmallTalk2Me, Hyring, Tracktest (Pipplet), ALTA, Tracktest (DET) and Hallo. They also share one competitor fact register.
- /resources and /faq share the reads of the EnglishScore Test Taker Hub, the ETS TOEIC resources page and the EF SET FAQ.
- No paid SEO tool was available, so search volumes are unknown. Check every primary in Google Keyword Planner (US).

## Competitor facts: official sources only, fetched 2 December 2026

- **Versant by Pearson:** pearson.com HR "our tests" page, the HR overview, the test-taker page and the Versant store page for the Speaking and Listening test. The two Pearson pages disagree on that test's length (17 minutes vs about 20 minutes), and the page shows both.
- **Duolingo English Test:** the official 2026 test-taker guide (PDF), plus two Duolingo blog posts (price $70, updated October 2026; scoring). englishtest.duolingo.com renders with JavaScript only and its help center returned 403.
- **Pipplet:** its own shutdown notice on updates.pipplet.com ("phased out by December 20, 2025") and two help-center articles. On 2 December 2026, pipplet.com returned 404 and ETS's Pipplet pages redirected to the ETS home page.
- **Linguaskill:** Cambridge's "information about the exam" page. Its length, score scale and price are not on that page.
- **TOEIC Listening and Reading:** the ETS examinee handbook (paper-delivered edition) and the ETS TOEIC prep page.
- Where a fact couldn't be verified, the page says "Not published". Third-party claims were not used: the $49 DET price, Pipplet's language count and credit terms, and rival vendors' tables.

## Before it goes live (business and legal)

1. **LEGAL REVIEW for all five compare pages** (/compare, /compare/spica-vs-versant, /compare/duolingo-english-test-alternative, /compare/pipplet-alternative, /compare/english-tests). They name competitors, state facts about them and carry trademark and non-affiliation lines. They use no logos and no "better than" claims, and each carries the note "Public information on 2 December 2026".
2. **Test-name similarity with Versant (high priority).** All five Spica work and placement test names in `tests.ts` closely match Pearson's five Versant test names. Those are English 4-Skills Essentials, Professional English, English Placement, English Writing, and English Speaking and Listening. The six task types of Spica's Speaking & Listening test also match the six sections Pearson lists for its test. Putting the two side by side on a comparison page may invite confusion or a trademark complaint. Legal should clear the names, or the business should consider renaming them, before the compare pages go live.
3. **[Spica result time: needs confirming]** on 3 compare pages. `website/lib` does not say how fast results arrive.
4. Pipplet page: decide whether Spica will import candidate lists exported from Pipplet. Today the page promises only spreadsheet invitations of up to 200.
5. FAQ: the live FAQ has answers whose facts are not in `website/lib` (retake waits, 14-day refunds, GST, accent scoring, data deletion). They were left out. Confirm them and add them to `website/lib` first if wanted.
6. /compare/english-tests: decide whether to add IELTS and TOEFL. They were left out as study and migration tests and were not verified.
7. Re-check every competitor fact on publishing day and update the date. Set a quarterly review.
8. /blog and /help (CMS) must exist at launch. /resources links to both.
9. Prices: `SHOW_PRICES` is false. Credit prices ($3–$5 per test) appear on the Versant page only with "(shown only if prices are switched on)".
