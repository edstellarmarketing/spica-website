# Spica site pages: hands-free content pipeline brief

Written 2 December 2026. Every agent building pages reads this first.

## The job

Run the six-stage page pipeline (`.claude/skills/page-content-builder/SKILL.md`) for each page in your batch, start to finish, and build the HTML. **The user has pre-approved every stage decision** ("consider I am approving all the decisions… hands-free"). So:

- Don't stop between stages and don't ask questions. Make the call the skill describes, record it, and move on.
- In each report, end every stage's Decision with: *"Approved: pre-approved by the user in chat on 2 December 2026 (hands-free run)."*
- Open questions that only the business can answer (prices, logos, legal wording) go in the report's "Before it goes live" list. Use visible placeholders; never block on them.
- **Do not** touch the pipeline artifact database (ArtifactData) or publish any artifact. The coordinator does that.

## Copy the home page, which is the finished example

`content/home/` is the reference build. Match it:

| File | What it is | Reference |
|---|---|---|
| `content/<slug>/<slug>-research.html` | Pipeline report: card row at the top, one section per stage with Scope → Sources → Findings → Analysis → Decision | `content/home/home-research.html` (copy its CSS and structure) |
| `content/<slug>/content.md` | Final approved copy (stage 5), section by section, with the head (title, meta, alt, schema) | `content/home/content.md` |
| `content/<slug>/check-results.txt` | Final `content_check.py` output | `content/home/check-results-final.txt` |
| `content/<slug>/<slug>.html` | Finished standalone page (stage 6) | `content/home/home.html` |

`<slug>` = URL path with "/" replaced by "." (for example `/organizations/recruiters` → `organizations.recruiters`, `/levels/b2` → `levels.b2`).

## Shell for every page (stage 6)

- Copy the `<style>`, utility bar, header (mega menu), mobile menu, footer, sticky CTA, theme switch and `<script>` from `content/home/home.html`. **Change every Sign in link to `https://spica.edstellar.com/app/login`.**
- Components and class names come from `spica-components.html`. Rules come from `brand-style-guide-spica.md`.
- Add breadcrumbs below the header (Home › Section › Page) with `BreadcrumbList` JSON-LD.
- Use one H1, semantic sections, and a real `<title>` and meta description. JSON-LD in the head: Organization, BreadcrumbList, FAQPage, plus Service, Product or HowTo where it fits. Show a "Last updated: 2 December 2026" line.
- Remove any "Draft for review" banner.
- Link only to site URLs in the hierarchy (header and footer of `content/home/home.html`, `research.html` Q5).

## Ground truth (no invented facts)

- **Spica facts come only from** `website/lib/tests.ts`, `solutions.ts`, `solutionExtras.ts`, `prices.ts`, `levels.ts`, `levelExtras.ts`, `samples.ts`, `site.ts`, `edstellar.ts`, and `research.html` (audiences Q3, hierarchy Q5, business models Q6, brand Q7–Q8).
- **Never invent** statistics, customers, testimonials, awards, accreditations, or "accepted by"/"recognized by" claims. Use visible placeholders such as `[Client logo]` and `[Customer quote — needs approval]`, and list them in the report.
- **Prices:** `SHOW_PRICES` is false. Wrap figures as "(shown only if prices are switched on)", or write lines that work without numbers.
- **Language:** US English. Plain words. Aim at CEFR B1 readers on learner pages and busy HR buyers on organization pages.
- **Scope:** Spica is for work, training and study placement. It is not a visa or immigration test.

## Research budget (keep it proportionate)

- **Stage 2:** 4–6 standard WebSearch calls.
- **Stage 3:** 2–3 searches. Read 6–8 provider pages for commercial pages and 3–5 for informational or utility pages. If no service providers rank (for example a brand-only utility page), say so and move on.
- **Fetching pages:** if WebSearch or WebFetch are deferred, load them with ToolSearch. If you can't fetch, use the `web-fetch` agent. If neither works, use the search snippets and say so in Sources.
- **Sharing research:** pages in one batch may share searches. For example, the six level pages (A1–C2) can share one stage-3 competitor read. Record which pages share what.
- **Be honest about sources:** say "appear in search results for", not "rank #N". There is no paid SEO tool; say so and recommend checking in Google Keyword Planner.

## Checks (stage 5 and stage 6)

```bash
python ".claude/skills/page-content-builder/scripts/content_check.py" content/<slug>/<slug>.html --primary "<primary>" --secondary "<kw1>" "<kw2>"
```

Targets:
- Flesch ≥ 60 overall and no section below 50.
- Average sentence ≤ 18 words; rewrite any sentence over 25.
- Primary keyword 0.5–1.5%, placed in the title, meta, H1, first 100 words and one H2.
- Each secondary keyword used 1–3 times.
- Title ≤ 60 characters; meta ≤ 155.

Fix and re-run until it passes. If a target truly can't be met (for example density on a very short utility page), say why in the report.

**Browser check:** optional but recommended for 1–2 pages per batch, using Playwright and `python -m http.server` on a port unique to your batch (see your batch number). Check 1440 and 390 widths with no horizontal scroll. Then stop the server and delete `.playwright-mcp/`. Always check that every page's HTML parses and its JSON-LD is valid JSON (a quick Python script is fine).

## Keywords

Use the primary keyword assigned in `content/_pipeline/keyword-register.md` as the stage-2 starting candidate. Stage 2 may refine it, but the final primary must not collide with any other page's primary in the register, or with the home page's ("AI English assessment platform"). If you change one, write the change and the reason in your batch log.

## When your batch is done

Write `content/_pipeline/batch-<n>.md` with one row per page: slug, URL, final primary keyword, the check numbers (Flesch, density, title and meta lengths), placeholders left, and decisions for the business. Your final message: a short summary of the same.
