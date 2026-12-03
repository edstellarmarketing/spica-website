# Batch 4: use-case hub and hiring use cases

Run on 2 December 2026, hands-free. The user pre-approved every stage decision in chat on 2 December 2026. All six stages were run for each page, one page at a time. Each page has four files in `content/<slug>/`: `<slug>-research.html`, `content.md`, `check-results.txt` and `<slug>.html`.

## Pages

| Slug | URL | Final primary keyword | Flesch (lowest section) | Density | Title / meta | Words | Placeholders left |
|---|---|---|---|---|---|---|---|
| use-cases | /use-cases | English assessment use cases | 78.2 (70.5) | 1.08 % (3 uses) | 56 / 153 | 1,114 | none |
| use-cases.pre-employment-screening | /use-cases/pre-employment-screening | pre-employment English test | 73.2 (65.4) | 1.19 % (4 uses) | 52 / 146 | 1,010 | [Case study — needs a real customer result and written approval] · [Customer quote — needs approval] |
| use-cases.high-volume-hiring | /use-cases/high-volume-hiring | high-volume English screening | 71.3 (61.9) | 0.92 % (3 uses) | 57 / 140 | 974 | [Case study — needs a real customer result and written approval] · [Customer quote — needs approval] |
| use-cases.campus-hiring | /use-cases/campus-hiring | English test for campus hiring | 74.5 (64.3) | 1.43 % (3 uses) | 57 / 148 | 1,046 | [Case study — needs a real employer result and written approval] · [Customer quote — needs approval] |

All four pages pass every `content_check.py` target. The primary keyword is in the title, meta, H1, first 100 words and one H2 on every page. The average sentence is 8.7–9.7 words, with no sentence over 25 words. Each secondary keyword is used 1–2 times.

## Keyword register

- No primary keyword was changed. All four kept their register keyword, and none collides with another page's.
- Other pages' keywords ("BPO English test", "free English level test" and the batch 5 use-case names) appear only as link text.
- Campus hiring: "campus hiring / campus drive / placement office" is mostly Indian English. Check a US variant ("graduate hiring", "college recruiting") in Keyword Planner.

## Research shared across the batch

- Stage 2 used 13 standard searches across the four pages. The hiring searches were shared between the three hiring pages and the hub.
- Stage 3 read 15 provider pages with WebFetch. EduSynch and HackerEarth were shared between pre-employment and high-volume, and HackerEarth and Mettl Spoken English between high-volume and campus.
- Two pages could not be fetched: British Council corporate (timeout) and ETS TOEIC organizations (header error). The hub's report uses their search snippets and marks them as such.
- No paid SEO tool was used, so search volume is unknown. Each report says so.

## Checks

- HTML parses with no unclosed tags or duplicate IDs. Each page has one H1, and every JSON-LD block is valid JSON: 4 on the hub, 5 on each use-case page. Every Sign in link points to `https://spica.edstellar.com/app/login`. No draft banner.
- **Browser check: not run.** Starting `python -m http.server 8804` was refused by the permission system, and Playwright blocks `file://` URLs. Please run the 1440 / 390 check before launch. The layout reuses the home page's grids. Tables scroll inside `.tbl-wrap`, and the hero cards are hidden below 960 px. No `.playwright-mcp/` folder was created.

## Decisions for the business (before it goes live)

1. **Case studies and quotes:** all three hiring pages have placeholders. Supply real, approved results, or hide those blocks. High-volume hiring also shows the contact-center example from `solutions.ts`, labelled "Example · not a customer result".
2. **Batch 5 dependency:** the hub links to all 9 use cases. Six of them are batch 5 pages, so hide those cards until the pages are live.
3. **Header menu:** the mega menu copied from home lists only 6 use cases. Add Campus hiring, Client-facing readiness and Employability certification, plus a "/use-cases" link.
4. **Edstellar overlap:** Edstellar's own "English Proficiency Assessment Services" page appears for "pre-employment English test". Decide on cross-linking so the two sites don't compete.
5. **Legal wording:** the pre-employment page says "Test only what the job needs … check local hiring rules with your legal team". Legal should review it.
6. **Prices:** `SHOW_PRICES` is false. The pages show credits per candidate (2 / 3 / 4) but no prices. High-volume says only that each credit costs less when you buy more. If prices are switched on, it could add "from $3 per credit at 500+".
7. **Campus wording:** confirm "on campus or from home". No source restricts where the test is taken, but each student needs their own device with a camera and microphone.
8. **Public job link limit:** the pages make no claim about a limit. Confirm whether there is one.
