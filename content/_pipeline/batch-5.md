# Batch 5: workforce and education use cases

Run 2 December 2026, hands-free (all stage decisions pre-approved by the user in chat on 2 December 2026). Six pages, each built through all six stages before the next one started. Each folder `content/<slug>/` holds `<slug>-research.html`, `content.md`, `check-results.txt` and `<slug>.html`.

## Pages

| Slug | URL | Final primary keyword | Flesch (lowest section) | Density (uses / words) | Title / meta | Placeholders left |
|---|---|---|---|---|---|---|
| use-cases.training-needs-analysis | /use-cases/training-needs-analysis | English training needs analysis | 78.6 (74.3) | 1.11 % (3 / 1,083) | 49 / 141 | [Case study — needs client approval] · [Customer quote — needs approval] |
| use-cases.english-training-programs | /use-cases/english-training-programs | corporate English training program | 75.7 (65.3) | 1.20 % (3 / 1,003) | 60 / 155 | [Case study — needs client approval] · [Customer quote — needs approval] |
| use-cases.client-facing-readiness | /use-cases/client-facing-readiness | client-facing English skills assessment | 72.7 (65.6) | 1.13 % (3 / 1,066) | 57 / 155 | [Case study — needs client approval] · [Customer quote — needs approval] · illustrative example to replace |
| use-cases.admissions-screening | /use-cases/admissions-screening | **English admission test for colleges** (changed) | 68.3 (59.1, hero) | 1.06 % (2 / 945) | 51 / 154 | [Case study — needs client approval] · [Institution quote — needs approval] |
| use-cases.measure-training-impact | /use-cases/measure-training-impact | measure English training impact | 81.7 (65.4) | 1.32 % (3 / 907) | 56 / 154 | [Case study — needs client approval] · [Customer quote — needs approval] · example before/after table |
| use-cases.employability-certification | /use-cases/employability-certification | employability English certificate | 72.7 (59.9, hero) | 1.02 % (3 / 879) | 54 / 152 | [Case study — needs client approval] · [Institution quote — needs approval] |

All six: average sentence 9.6–10.1 words, no sentence over 25 words, primary keyword OK in title, meta, H1, first 100 words and an H2, each secondary keyword used 1–3 times. One H1 each; HTML parses with no unclosed or mismatched tags and no duplicate IDs; JSON-LD (Organization, BreadcrumbList, Service, HowTo, FAQPage) is valid JSON on every page. Sign in goes to `https://spica.edstellar.com/app/login`; no draft banner.

## Keyword changes from the register

- **use-cases.admissions-screening:** "English test for admissions" → **"English admission test for colleges"** (Q5's original wording). The register phrase is held by IELTS, PTE, TOEFL and Duolingo pages for high-stakes university entry, and Spica's own score page says its results are not designed for admission decisions that require a specific approved test. The new phrase fits the college-run screening that Spica supports. It doesn't collide with any other primary ("English test for universities" stays with /organizations/universities). The old phrase stays on the page as a secondary keyword.
- All other pages kept their register keyword. "Business English certification for employees" (Q5) and "measure English training ROI" (Q5) are used as secondary keywords only. See the reasons in each research report.

## Shared research

- Stage 3 workforce read (EF Corporate assessments, Cambridge Linguaskill for employers, Tracktest, ALTA, Versant corporate, Edstellar English proficiency assessment) was shared by training-needs-analysis, english-training-programs and client-facing-readiness. Measure-training-impact reused EF, Versant and Edstellar.
- The Cambridge Linguaskill read was shared by admissions-screening and employability-certification.
- No paid SEO tool was used. Volume is unknown and difficulty was estimated from who appears in results. Check every primary in Google Keyword Planner.
- Fetch failures (named in each report): British Council corporate pages and the Aptis for business page (timeouts), Speexx and Pipplet (404), Duolingo institutions (empty), ETS TOEIC pages (header overflow). Admissions-screening has 5 provider pages, below the 6–8 target, because most results were articles or university info pages.

## Browser check

**Not run.** Starting `python -m http.server 8805` was denied by the permission system, and Playwright blocks `file://` URLs. Static checks were done instead (HTML parse, JSON-LD, one H1, links). Layout uses the home shell unchanged, plus small grids that collapse to one column under 900px; wide tables scroll inside their own container. To check: serve `content/` on port 8805 and test 1440 and 390 widths. `.playwright-mcp/` was not created.

## Before it goes live / decisions for the business

1. **Case studies and quotes:** 6 × [Case study — needs client approval] plus 6 quote placeholders. Each page also shows an example labeled "Example". Five come from `solutions.ts`. Client-facing readiness uses an illustration written for the page, which should be replaced by a real case.
2. **Prices:** `SHOW_PRICES` is false. The pages name the 30-day pilot (10 licenses), "per learner per month", the "education price" and "ask for a quote", with no figures.
3. **Edstellar overlap:** Edstellar's own "English Proficiency Assessment Services" page sells consultant-led needs analysis and pre/post measurement with third-party tests, and lists Spica only in its footer. It may compete with these pages in search. Decide whether it should link to or recommend Spica.
4. **No live classes:** english-training-programs says plainly that Spica is practice and testing, not live classes, and points people to Edstellar's instructor-led training. Confirm.
5. **Admissions wording:** the "Know the limits" table (not for visas or admissions that require an approved test) reuses the site's own disclaimer. Ask legal to review it.
6. **Product confirmations:** (a) Do organizations get a free placement test? The pages don't promise one. (b) Admissions invite options: the pages claim email and public link only, not spreadsheet upload, and don't say whether applicants need an account. (c) Co-branded certificates for colleges: a competitor offers them, but Spica documents logo and color for training providers only.
7. **Navigation:** the header mega menu copied from home lists 6 of the 9 use cases. Add Client-facing readiness, Employability certification and Campus hiring when the menu is finalized.
8. **Keyword Planner:** confirm volume for all six primaries, especially "client-facing English skills assessment" and "employability English certificate", which have few exact-match pages.
