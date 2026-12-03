# Batch 2: individual and test-taker pages

Run on 2 December 2026, hands-free. Every stage decision was pre-approved by the user in chat. All six stages were run for each page, one page at a time. Each page has four files in `content/<slug>/`: `<slug>-research.html`, `content.md`, `check-results.txt` and `<slug>.html`.

## Pages

| Slug | URL | Final primary keyword | Flesch (lowest section) | Density | Title / meta | Words | Placeholders left |
|---|---|---|---|---|---|---|---|
| individuals | /individuals | test my English level | 82.4 (69.1) | 0.70% | 54 / 155 | 1,142 | None visible; prices hidden ("Price shown in Spica after free sign-up") |
| certificate | /certificate | English certificate online | 81.9 (69.3) | 0.85% | 60 / 146 | 1,063 | Hidden price line ($15, shown only if prices are switched on) |
| how-to-take-a-test | /how-to-take-a-test | how to take an online English test | 80.5 (72.3) | 1.31% | 51 / 152 | 1,072 | None |
| understanding-your-score | /understanding-your-score | English test score report (**changed**) | 79.8 (72.0) | 0.68% | 49 / 150 | 1,181 | None |
| invited | /invited | Spica test invitation | 76.0 (71.3) | 1.13% | 52 / 154 | 798 | **[support email]** |
| certificate-check | /certificate-check | verify an English certificate (natural form of "verify English certificate") | 77.0 (61.4) | 1.01% | 55 / 154 | 796 | Demo verify script (sample code SPC-4821-B2 only) |

Every page passes all checks. The primary keyword is in the title, meta, H1, first 100 words and one H2. No sentence is over 25 words, and the average sentence is 8.7 to 10.7 words. Each secondary keyword is used 1 to 3 times. The HTML parses, and every JSON-LD block is valid JSON. All six pages were checked with Playwright on port 8802 at 1440 and 390 wide: no horizontal scroll and one H1 each. The server was stopped and `.playwright-mcp/` was deleted afterwards.

## Keyword changes from the register

- **understanding-your-score:** changed from "English test score meaning" to **"English test score report"**. The original phrase reads awkwardly as an exact match, and its results were one site's articles (Pearson PTE). Searchers write "score report explained" or "how to read". The new phrase collides with no other primary. (/samples owns "sample English test report", which is a different phrase with a different intent.)
- **certificate-check:** kept "verify English certificate", written in its natural form "verify an English certificate". Search engines treat the two as the same query.
- **individuals:** kept. "English certificate online" and "free English level test" appear only as link text.

## Shared research

- /individuals and /certificate share the stage 2–3 certificate searches.
- /how-to-take-a-test and /invited share the test-day, requirements and candidate-invite searches, and the provider reads (Versant test-taker preparation, Pearson VUE OnVUE).
- Some fetches failed (Berlitz, ETS, Aptis, IELTS, TestGorilla, Criteria, telc). Each report says which pages came from search snippets only.

## Decisions for the business (Before it goes live)

1. **Level Test certificates (conflict in the sources).** `tests.ts` says "A pass gives a level certificate", but `/legal/certificates` says Level Tests "do not give a certificate". The pages say only "passed or not passed". Please choose one rule and fix the other file.
2. **Support email:** /invited shows the `[support email]` placeholder from `site.ts`.
3. **Verify form wiring:** /certificate-check uses `GET /certificate-check?code=…`. The live site should send that to the app's `/certificate/<code>` (`app.certificateCheck`). Please also confirm the real code format (placeholder: SPC-0000-XX).
4. **Prices:** `SHOW_PRICES` is false, so no figures are shown. If prices are switched on, add the figures from prices.ts.
5. **What job candidates see:** the codebase says only that the recruiter receives the report. Please confirm whether candidates see their own result. /invited does not say.
6. **Devices:** please confirm whether phones and tablets are blocked for real tests, and list supported browsers if there is a fixed list.
7. **Invitation emails** should link to /invited.
8. **Planned parent pages:** /resources (breadcrumb on two pages) and /samples (score page CTA) are planned for batches 9 and 8.
9. **Next.js port:** /individuals replaces /solutions/individuals and needs a redirect.
10. **No recognition, testimonial or statistics claims** were made on any page. Add them only with evidence and written permission.
