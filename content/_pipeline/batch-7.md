# Batch 7: Why Spica trust pages

Run on 2 December 2026, hands-free. All six stages were pre-approved by the user in chat on 2 December 2026. Each page has four files in `content/<slug>/`: `<slug>-research.html`, `content.md`, `check-results.txt` and `<slug>.html`.

## Results

| Slug | URL | Final primary keyword | Flesch (lowest section) | Density | Title / meta | Words | Placeholders left |
|---|---|---|---|---|---|---|---|
| why-spica | /why-spica | why choose Spica | 74.9 (62.6) | 1.17 % (4) | 56 / 150 | 1,029 | [Recognition — needs confirmed list] · [Client logo] × 4 · [Customer quote — needs approval] · [Security certification — only if real] |
| recognition | /recognition | CEFR certificate for employers *(changed)* | 75.4 (68.7) | 1.12 % (3) | 57 / 154 | 1,074 | [Recognition — needs confirmed list] |
| test-quality | /test-quality | English test validity and reliability | 73.6 (61.9) | 1.45 % (3) | 58 / 154 | 1,031 | [Reliability and validity figures — publish only after a completed study] · [Research partner — only if real] |
| how-ai-is-used | /how-ai-is-used | AI English scoring | 77.9 (67.9) | 1.24 % (4) | 45 / 149 | 964 | [Scoring study results — only if real] |
| security | /security | proctored English test online | 72.5 (59.9) | 1.13 % (3) | 59 / 152 | 1,062 | [Security certification — only if real] · [security email] · [privacy email] |
| about | /about | Spica by Edstellar *(trimmed)* | 68.6 (58.6) | 1.38 % (4) | 55 / 142 | 870 | [Leadership names and photos — needs approval] |

All six pages meet these targets:

- Primary keyword in the title, meta description, H1, first 100 words and one H2.
- Every secondary keyword used 1–3 times.
- Average sentence of 8.8–9.8 words, with no sentence over 25 words.
- One H1 per page.
- Four JSON-LD blocks per page, all valid JSON: Organization, WebPage (AboutPage on /about), BreadcrumbList and FAQPage.
- Every internal link points to a URL in the Q5 hierarchy.
- Every Sign in link goes to `https://spica.edstellar.com/app/login`.
- No "Draft for review" banner.

## Keyword changes from the register

- **recognition:** "Spica English test recognition" → **"CEFR certificate for employers"**.
  - The brand phrase has no search demand yet, and the generic "recognition" results are acceptance lists that Spica can't honestly match.
  - "CEFR certificate for employers" describes the product exactly, has medium difficulty, and isn't used by any other page in the register.
  - The brand phrase stays as a secondary keyword and appears in an H2.
- **about:** "about Spica by Edstellar" → **"Spica by Edstellar"**. "About" is only a navigational word, and the title and H1 still read "About Spica by Edstellar".
- **why-spica:** kept "why choose Spica".
  - Research showed that "Spica" alone collides with other brands (a medical cast, workplace software, a car seat, a star).
  - The title and H1 always pair it with "English test(s)".
- **test-quality, how-ai-is-used, security:** unchanged.

## Research shared across the batch

Three research passes ran in parallel, each covering two pages:

- why-spica + about
- recognition + test-quality
- how-ai-is-used + security

Each pass ran 7–13 WebSearch calls on 2 December 2026 and read 4–6 provider pages per page. No paid SEO tool was available, so volumes are unknown and difficulty is estimated from who appears in results. Check the final keywords in Google Keyword Planner.

## Checks not run

The browser check (1440 / 390 px) was not run. Starting `python -m http.server 8807` was refused by the session's permission settings, and Playwright blocks `file://` URLs.

Everything else was checked by script: HTML, JSON-LD, H1 count and links. The pages reuse the home page shell. Every table sits in its own horizontal scroll box, so the page itself shouldn't scroll sideways. Run the browser check before launch. No `.playwright-mcp/` folder was created.

## Decisions for the business

1. **Recognition list.** Only add organizations that agree in writing to be named. Until then the placeholder stays on /why-spica and /recognition.
2. **Level Test certificates conflict.** `legal/certificates` says Level Tests "do not give a certificate", but `tests.ts` says "A pass gives a level certificate". The pages avoid the point. Decide which is true.
3. **Security certification.** None is shown. Edstellar's own ISO 9001 / 27001 certificates (claimed on edstellar.com) must not appear on Spica pages unless they are confirmed to cover Spica.
4. **Data-law sentence on /security.** "Built to meet India's DPDP Act and the EU and UK GDPR, with standard contractual clauses" is copied from the live security page. Legal should confirm it. It is not a certification claim.
5. **Contact emails.** `[security email]` and `[privacy email]` are still placeholders in `site.ts`.
6. **Gatekeeper pack.** Q5 asks for a DPA download and a subprocessor list on /security; neither exists in the codebase yet. Also confirm the Test Description and Validation Summary can really be sent "on request".
7. **Edstellar head office.** edstellar.com/about-us gives Bengaluru, India as HQ. The Spica pages use the Lewisville, Texas address from `site.ts`, as the brief requires. Align the two sites.
8. **Leadership on /about.** Names and photos need approval, or the Team card should be dropped.
9. **Language count.** The codebase says 16, 17 and 18 languages in different places, so these pages give no number. Settle one figure for the site.
10. **Accuracy and research.** No accuracy percentages or reliability figures appear. Placeholders on /test-quality and /how-ai-is-used mark where study results go once a study is complete.
