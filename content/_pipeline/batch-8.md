# Batch 8: Commercial and contact pages

Run on 2 December 2026, hands-free. All six stages were pre-approved by the user in chat on 2 December 2026. Each page has four files in `content/<slug>/`: `<slug>-research.html`, `content.md`, `check-results.txt` and `<slug>.html`.

## Results

| Slug | URL | Final primary keyword | Flesch (lowest section) | Density | Title / meta | Words | Placeholders left |
|---|---|---|---|---|---|---|---|
| pricing | /pricing | English test pricing *(refined)* | 79.9 (66.4) | 0.66 % (3) | 52 / 149 | 1,372 | None in the copy. Every price figure is wrapped (`data-price`) and hidden while `SHOW_PRICES` is false |
| demo | /demo | English assessment demo | 76.6 (64.2) | 0.99 % (3) | 48 / 130 | 906 | [sales email] · [Pilot price and terms: needs business confirmation] |
| samples | /samples | sample English test report | 80.7 (74.9) | 1.15 % (3) | 48 / 149 | 1,047 | None (live sample links need the app URL confirmed) |
| developers | /developers | English test API | 70.4 (60.0) | 0.95 % (3) | 48 / 149 | 950 | [API base URL] |
| partners | /partners | English test reseller program | 71.2 (63.0) | 1.15 % (3) | 48 / 150 | 1,048 | [partners email] |
| contact | /contact | contact Spica (brand) | 77.5 (71.6) | 1.07 % (3) | 42 / 147 | 560 | [sales email] · [support email] · [partners email] · [privacy email] · [security email] · Grievance Officer [name and email] |

All six pages meet these targets:

- Primary keyword in the title, meta description, H1, first 100 words and one H2.
- Every secondary keyword used 1–3 times.
- Average sentence of 8.0–9.3 words, with no prose sentence over 25 words. The checker flags one "sentence" on /developers, but it is the Node.js code sample, not prose.
- One H1 per page; HTML parses with no unclosed tags and no duplicate IDs.
- Four JSON-LD blocks per page, all valid JSON: Organization, BreadcrumbList, FAQPage, plus Service (pricing, demo), WebPage (samples, partners), WebAPI (developers) or ContactPage (contact).
- Breadcrumbs below the header, every internal link points to a URL in the Q5 hierarchy, and every Sign in link goes to `https://spica.edstellar.com/app/login`.
- "Last updated: 2 December 2026" is shown, and there is no "Draft for review" banner.

## Keyword changes from the register

- **pricing:** "English test price" → **"English test pricing"**. It has the same intent and the same mid-size competitors (Tracktest, Berlitz, Marlins). It reads naturally in a pricing title and H1. "English test price" stays as a secondary. No collision.
- All other pages kept their register keyword.

## How prices are handled (pricing page)

- Every figure from `website/lib/prices.ts` sits in a `data-price` span, which CSS hides. A `data-noprice` line shows instead, using the live strings "Price after free sign-up" and "Ask for a quote".
- The page script has `var SHOW_PRICES = false;`. Setting it to `true` shows the figures and hides the no-price lines.
- No price appears in the JSON-LD.
- The content checker reads hidden spans too, so the word count includes both versions of each line.

## Facts checked against the codebase

- **developers:** every endpoint, scope, limit and event is matched to `backend/src/api/*`, `webhooks/service.ts`, `sso/*` and `plans/config.ts`. The evidence table is in `content/developers/content.md`. Two claims from the live site were dropped because nothing in the code backs them: the "90 days' notice / 12 months for old versions" promise, and the "set-up guides" for Entra, Google and Okta. The page also says plainly that there are no ready-made ATS apps and no SCIM groups.
- **partners:** the four partner types (Reseller, Channel Partner, Affiliate Partner, Referral Partner), demo licenses, rules and data access come from `backend/src/channelPartners/*`. Research Q6 proposed three programs, but the codebase already has four, so the page follows the code. No rates are shown: they are set per partner in each agreement.
- **samples:** the sample scores come from the made-up data in `backend/src/certificates/sampleReports.ts` and `routes.ts`: 58/90 B2 overall, ID SPC-26-000123, code SAMPLE. The questions come from `website/lib/samples.ts`. Every sample is labeled as made-up.
- **demo / contact:** demo details come from `website/app/(site)/demo/page.tsx`, the pilot from `prices.ts` (10 licenses, 30 days), and the address and phone from `site.ts`.

## Research notes

- **Stage 2:** 4–5 WebSearch calls per page, and 2 for contact (light research). No paid SEO tool was used, so volumes are unknown; check the picks in Google Keyword Planner.
- **Stage 3:** WebFetch was used; failures are logged in each report.
  - Pricing: 5 pages read.
  - Demo: 4 read; Speaknow, iTEP and Cambridge failed.
  - Samples: 2 read; the results are almost all PDFs, which were excluded.
  - Developers: 3 read.
  - Partners: 4 read.
  - Contact: no service providers rank for the brand query. "Spica" alone returns the star and other brands, so the page repeats "Spica by Edstellar" and "Edstellar Inc." as entities.
- **Browser check:** not run. Starting `python -m http.server` on port 8808 was blocked by the session's permission system, and Playwright blocks `file://` URLs. Instead, each page passed a Python parse check (tags, one H1, IDs) and a JSON-LD check. Every table sits in an `overflow-x` wrapper and every grid uses `minmax(0, 1fr)`, as the home shell does. **Recommended:** run a 1440 / 390 browser check on /pricing and /demo before launch. No `.playwright-mcp/` folder was created.

## Decisions for the business

1. **Show prices?** `SHOW_PRICES` stays false (owner Option C, 23 Nov 2026). Q6 recommends showing individual and credit prices. Turning them on takes one line on /pricing.
2. **Pilot terms:** is the 30-day, 10-license pilot free, and what happens on day 31? (/demo placeholder)
3. **Email addresses:** sales, support, privacy, security and partners are all still placeholders in `site.ts`. A Grievance Officer (India) must also be named.
4. **Forms:** the demo, partner and contact forms have fields only, with no backend. Choose a form service or CRM.
5. **App URLs:** the live sample links use `https://spica.edstellar.com/app/sample-report?test=…` and `/app/certificate/SAMPLE`, to match the new Sign in base. `site.ts` still points to the Vercel URL. The API base URL is also needed for /developers.
6. **API policy:** decide on versioning and deprecation, and whether to publish the OpenAPI file.
7. **Partner rates:** publish standard rates or keep them per agreement. The partner agreement in the code still has legal placeholders ("[legal entity name, address]", minimum resale price), so it needs legal review before partners sign.
8. **Consistency:** the home page mock certificate uses an invented code (SPC-4821-B2, 68/90). Consider switching it to the codebase sample (SAMPLE, 58/90, B2), as /samples does.

No customers, logos, statistics, integrations or rates were invented.
