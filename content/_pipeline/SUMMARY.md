# Spica site content pipeline: summary of the hands-free run

Run on 2 December 2026. **57 new pages** went through all six stages, plus the existing home page, for 58 pages in total. Every stage decision was pre-approved by the user in chat. Per-batch detail is in `batch-1.md` … `batch-9.md`.

Each page is in `content/<slug>/`: `<slug>-research.html` (the stage 1–6 report), `content.md` (final copy), `check-results.txt` (the content_check output) and `<slug>.html` (the finished page).

## Checks across the whole site

- **Content check:** every page passes the content_check targets. Flesch is ≥ 60 overall with no section under 50, average sentences are 7–11 words, no sentence is over 25 words, primary density is 0.64–1.45%, the primary keyword is placed in the title, meta, H1, first 100 words and one H2, and every title is ≤ 60 characters and every meta ≤ 155. Known checker gap: phrases with CEFR codes ("B2 English level") always report first-100-words as "--" because the script splits "B2" into "B" and "2". It was checked by hand.
- **Keywords:** the 58 primary keywords are all unique, so no two pages compete.
- **Static check (all 59 HTML files):** each has one H1, valid JSON-LD, no duplicate IDs, Sign in going to `https://spica.edstellar.com/app/login`, no draft banner, and every internal link points to a built page or to a known non-pipeline route (/blog, /help, /legal/*).
- **Menu:** "By use case" now lists all 9 use cases plus "All use cases" on every page and in `spica/index.html`.
- **Browser check (1440 / 390, no sideways scroll):** done for batches 1 (2 pages), 2 (all), 6 (all) and 9 (2 pages). It **still needs doing** for batches 3, 4, 5, 7 and 8, because the local server was blocked by the permission settings.

## Keyword changes from the register

| Page | Register keyword | Final keyword | Why |
|---|---|---|---|
| /recognition | Spica English test recognition | CEFR certificate for employers | No demand for the brand phrase |
| /about | about Spica by Edstellar | Spica by Edstellar | "about" is only a navigational word |
| /pricing | English test price | English test pricing | Reads better; same intent |
| /understanding-your-score | English test score meaning | English test score report | Awkward as an exact phrase |
| /certificate-check | verify English certificate | verify an English certificate | Natural wording of the same query |
| /organizations/universities | English test for universities | English assessment for universities | The original returns student exam pages |
| /use-cases/admissions-screening | English test for admissions | English admission test for colleges | The original is owned by IELTS, TOEFL and Duolingo |
| /resources | English assessment resources | English test resources | The original returns school curriculum sites |

## Decisions for the business before launch

### Legal (high priority)

1. **Test names.** All five Spica work and placement test names, the Speaking & Listening task types and the 10–90 scale closely match Pearson Versant's. Clear them or rename before launch; renaming later costs search ranking. (Batches 1 and 9.)
2. **Review before publishing:**
   - the 5 compare pages (competitor facts are sourced and dated 2 December 2026; re-check them on publishing day)
   - /levels/score-comparison (IELTS, TOEFL and Duolingo trademarks)
   - the admissions "Know the limits" table
   - the pre-employment fair-use note
   - the /security data-law sentence (DPDP / GDPR)
   - the partner agreement placeholders
3. **TOEFL source.** The TOEFL mappings come from an ETS report PDF marked "confidential". Swap in the public ETS page.

### Facts that contradict each other or need confirming

4. **Level Test certificates.** `tests.ts` says a pass gives a certificate, but `/legal/certificates` says it doesn't. The pages avoid the point until this is decided.
5. **Price wording.** The home page says "from $3 per test"; the organization pages say "from $3 per credit" (a test uses 1–4 credits). Pick one.
6. **Language count.** The codebase says 16, 17 and 18 in different places.
7. **Product facts to confirm:**
   - Free test: length, proctoring and result speed.
   - Results: "ready in minutes"?
   - Devices: phones allowed for BPO applicants?
   - Candidates: do invited candidates see their own result?
   - Pilot: price and terms, and what happens on day 31?
   - URLs: the sign-up URL (pages use `/app/signup`) and the API base URL.
   - Certificates: the code format, and whether certificates can be co-branded.
8. **Edstellar HQ.** Edstellar's site gives Bengaluru, India as HQ; Spica's `site.ts` gives Lewisville, TX.

### Content to supply (visible placeholders)

9. **Proof:** client and institution logos (about 40 placeholders), customer quotes, and case studies on all 9 use-case pages. Each needs written permission. Also replace the made-up example on client-facing readiness.
10. **Contacts:** the support, sales, partners, privacy and security emails, and the Grievance Officer's name and email.
11. **Other:** the recognition list (only organizations that agree in writing), leadership names and photos for /about, and sample audio for the test pages.

### Business choices

12. **Prices:** switch `SHOW_PRICES` on or not. Q6 recommends showing individual and credit prices.
13. **Edstellar cross-linking:** Edstellar's "English Proficiency Assessment Services" page competes for the same buyers and searches. Agree on how the two sites link.
14. **IELTS and TOEFL:** add them to /compare/english-tests or not.
15. **FAQ facts:** retake waits, refunds, GST, accent scoring and data deletion are on the live FAQ but not in `website/lib`. Confirm them before adding.

## Technical follow-ups

- Run the 1440 / 390 browser check on batches 3, 4, 5, 7 and 8.
- Connect the forms to a backend (demo, contact, partners and certificate verify) and send `/certificate-check?code=` to the app.
- Port the pages to Next.js:
  - new routes: /organizations/*, /use-cases/*, /levels/score-comparison, /compare/*, /invited, /certificate and /resources
  - a redirect from /solutions/* to /organizations/*
  - add the new routes to `pages.ts`
- Add a favicon and a 1200×630 social image.
- Check all primary keywords in Google Keyword Planner; no paid SEO tool was available. The least certain are "client-facing English skills assessment", "employability English certificate", "English test for campus hiring" and the 7-word recruiters keyword.
- Fix the `content_check.py` word pattern so CEFR codes match.
- The legal pages, /blog, /help and /customers were outside this run.
