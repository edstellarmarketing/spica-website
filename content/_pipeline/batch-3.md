# Batch 3: For Organizations pages (log)

Run hands-free on 2 December 2026. The user pre-approved every stage decision. Each page has its four files in `content/<slug>/`: `<slug>-research.html` (stages 1–6), `content.md`, `check-results.txt` and `<slug>.html`.

## Results

| Slug | URL | Final primary keyword | Flesch (lowest section) | Primary density (uses) | Placement | Title / meta | Words | Placeholders left |
|---|---|---|---|---|---|---|---|---|
| organizations | /organizations | English assessment for organizations | 77.6 (59.9) | 0.95% (3) | All OK | 57 / 148 | 1,263 | [Client logo] × 6, 1 customer quote, price lines |
| organizations.companies | /organizations/companies | English assessment for employees | 77.2 (64.7) | 1.05% (3) | All OK | 60 / 151 | 1,138 | [Client logo] × 6, 1 customer quote, license prices |
| organizations.recruiters | /organizations/recruiters | English test for recruiters and staffing agencies | 71.4 (63.4) | 1.39% (2) | All OK | 57 / 149 | 1,006 | [Client logo] × 6, 1 customer quote, credit prices |
| organizations.bpo-contact-centers | /organizations/bpo-contact-centers | BPO English test | 70.7 (60.8) | 1.12% (4) | All OK | 60 / 149 | 1,074 | [Client logo] × 6, 1 customer quote, credit prices |
| organizations.training-providers | /organizations/training-providers | English test for language schools | 84.0 (76.5) | 0.99% (2) | All OK | 57 / 155 | 1,008 | [Client logo] × 6, 1 customer quote, license prices |
| organizations.universities | /organizations/universities | English assessment for universities (changed) | 69.0 (59.2) | 0.82% (2) | All OK | 56 / 155 | 970 | [Institution logo] × 6, 1 customer quote, education discount |

All pages: average sentence 8.4–8.9 words, no sentence over 25 words, every secondary keyword used once. One H1 each. JSON-LD (Organization, BreadcrumbList, Service, FAQPage with 7 questions) parses as JSON. HTML parses with no unclosed or mismatched tags. Sign in goes to `https://spica.edstellar.com/app/login`. No draft banner. "Last updated: 2 December 2026" is visible. Every internal link is in the Q5 hierarchy.

Secondary keywords:
- organizations: English proficiency test for employers · English language assessment for business · English testing for companies · workplace English assessment
- companies: corporate English test · English proficiency test for employees · employee English training · English test for staff
- recruiters: candidate English screening · English test for hiring · English proficiency test for recruiters
- bpo-contact-centers: call center English assessment · contact center English test · spoken English test for hiring
- training-providers: CEFR progress test · English test for training providers · before and after English test
- universities: English test for universities · English placement test for universities · English exit test · English assessment for students

## Keyword changes against the register

- **organizations.universities:** changed from "English test for universities" to **"English assessment for universities"**. Search results for the register phrase are articles that help students pick an admission exam (TOEFL, IELTS, PTE, Duolingo), and that intent is often linked to visas. Results for the new phrase are institutional pages (British Council higher education, Aptis for education, Transparent PULSE, ETS institutions). The new phrase collides with no other page. The register phrase stays as a secondary keyword.
- All other pages keep their register primary.

## Research sharing

- **Stage 2:** 4–5 standard searches per page, 26 in total. The hub reused 2 of its searches for Companies.
- **Stage 3 provider reads, shared across pages:**
  - Tracktest (companies) and Cambridge Linguaskill for employers: hub and Companies.
  - EF Corporate: read for the home page; reused by the hub and Companies.
  - Hyring and HackerEarth: read for the home page; reused by Recruiters.
  - Criteria CLPT: Recruiters and BPO.
  - Linguaskill for education institutions and EduSynch: Training Providers and Universities.
- **Pages read per page:** 6 each for the hub, Companies, Recruiters and BPO; 5 each for Training Providers and Universities. Some providers timed out or failed: British Council (×3), Berlitz (×2), ETS, and Oxford Online Placement (DNS). This is stated in each report.
- No paid SEO tool was available. Volumes are unknown; check them in Google Keyword Planner.

## Browser check

**Not run.** Starting `python -m http.server 8803` was denied by the session's permission classifier, and Playwright blocks `file:` URLs. Static checks were done instead: HTML parse, JSON-LD parse, one H1, and links. Layout safety comes from the home page shell. Tables sit in `overflow-x: auto` wrappers, all grids use `minmax(0, 1fr)`, and the hero mock is hidden below 960px. **Recommended:** the coordinator runs one 1440 / 390 pass on any one of these pages.

## Before it goes live (business decisions)

1. **Logos and quotes.** 36 logo placeholders and 6 quote placeholders across the batch need written permission.
2. **Prices.** `SHOW_PRICES` is false, so every figure is tagged `data-price` with the note "shown only if prices are switched on". Decide whether to show credit and individual prices (Q6 recommends showing them).
3. **Credit wording.** The pages say "from $3 **per credit**", and a test uses 1–4 credits. The home page says "from $3 per test". Align the two.
4. **BPO offer.** Q6 recommends a free pilot batch and committed-volume contracts (5,000+ / 25,000+ tests a year), but neither exists yet. The BPO page says "Ask about a pilot batch" and "ask us for a quote". Define the offer.
5. **Mobile test-taking for BPO applicants.** Competitors allow phones; Spica's guidance says laptop or desktop. Confirm.
6. **Training providers.** Define the partner and reseller terms before /partners goes live. Also confirm whether certificates can carry a provider's logo. Only "your logo and colour in the app" is confirmed, and the page claims nothing more.
7. **Edstellar overlap.** edstellar.com has an "English Proficiency Assessment Services" page aimed at the same corporate buyers. It lists Spica only in its footer. Agree on cross-linking so the two pages don't compete.
8. **Universities.** A student-pays certificate model (Q6) is not defined, so the page doesn't mention it. B5 buyers want validity evidence, so /test-quality needs real data. No "accepted by" claims were made.
9. **Facts to confirm.** "Most results are ready in minutes" comes from the test pages' fact row in website code. Q6 mentions an annual-prepay discount; it isn't in prices.ts, so it isn't shown.
10. **Recruiters keyword.** The 7-word primary allows only 2 exact uses, and its volume is probably very low. If Keyword Planner shows near zero, consider "English test for recruiters".
11. **Routes.** Port the pages to Next.js under `/organizations/*`. The current route is `/solutions/*`, which Q5 renames. The BPO page and the hub are new routes.

## Not touched

The pipeline artifact database (ArtifactData) was not used and nothing was published. The build script lives in the session scratchpad (`b3/build.py`) and is not part of the deliverables.
