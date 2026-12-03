# Spica Brand & Publishing Style Guide

> Version 1.0 — December 2026
> Audience: Content, Publishing, Marketing, Design and Development teams
> Source of truth: design tokens in `frontend/src/index.css` (the Spica app). The website (`website/app/globals.css`) must match these values.
> Companion to the [Edstellar Brand & Publishing Style Guide](brand-style-guide.md). Spica is an Edstellar product with its own palette. Where this guide is silent, follow the Edstellar guide.

---

## 0. The Brand Idea — Why These Colours

**Spica** is the brightest star in the constellation Virgo. Its name is Latin for **"ear of wheat"**: the star marks the ear of grain the maiden holds. The name joins two ideas, a guiding light and a harvest. In other words, steady growth that is finally measured and recognised.

That matches what Spica does. It measures and certifies English skills fairly, calmly and in a human way, so people can show the growth they have worked for.

The palette is called **Sage & Clay**. It has a light theme, **Sunlit Clay**, and a dark theme, **Kiln Dusk**:

| Idea | Colour | Why |
|------|--------|-----|
| Earth, craft, warmth | **Clay** `#A95F43` | Primary brand colour. Human and warm, not cold "exam-hall" blue. It calms people before a test. |
| The wheat field, the test paper | **Paper / Cream** `#F3EBD8` | A soft, sunlit background that is easy on the eyes during a 60-minute test. |
| Growth, passing, "correct" | **Moss** `#4A6D3F` | The harvest: progress, success and the earned certificate. |
| The ear of grain | **Wheat** `#E0AA52` | Used for the Reading skill and warm highlights. |
| Night sky, the star | **Kiln Dusk** `#18140D` + bright moss `#7FCB6B` | Dark mode: the bright accent glows like a star against a warm night. |
| Ink and authority | **Espresso Ink** `#2E2419` | A warm near-black for text. Serious without being harsh. |

**Spica vs Edstellar:** Edstellar's corporate palette is navy and lime. Spica deliberately uses warm earth tones so it reads as a learner-friendly product. The two link through the **"Spica by Edstellar"** wordmark, not through shared colours.

---

## 1. Brand Voice

Spica measures people at a stressful moment, so **every word should lower anxiety and raise trust.**

**Calm and encouraging, never clinical.** Write as a friendly, expert examiner who wants the candidate to do their best. Say "Take a breath, then press Start", not "Commence assessment".

**Plain English for a global audience.** Many readers are still learning English, which is the reason they are here. Use short sentences and common words. Avoid idioms, phrasal-verb chains and jokes. Aim for CEFR B1 readability on learner-facing pages.

**Fair and transparent.** Explain how scores are made, how AI is used, and what happens to recordings and data. Never overclaim accuracy. Back up claims with specifics such as CEFR levels, number of skills and turnaround time.

**Proud of progress, not of ourselves.** Celebrate the learner's result ("You reached B2"), not the product.

| Do | Don't |
|----|-------|
| "Your result is ready." | "Assessment outcome generated." |
| "Check your microphone before you start." | "Ensure audio peripheral functionality." |
| "AI helps score your answers. People check the results." | "Our revolutionary AI delivers perfect scores." |

---

## 2. Typography

### Font Families

| Role | Font | When to use |
|------|------|-------------|
| Display / Headings | **Outfit** (500, 600, 700, 800) | All headings H1–H4, navigation, buttons, eyebrow labels |
| Body copy, UI | **Inter** (400, 500, 600, 700) | All running text, form labels, captions, table text |
| Data / codes | **IBM Plex Mono** (400, 500) | Certificate IDs, verification codes, test timers, API samples |
| Logo wordmark only | **Playfair Display** (400, 700, italic) | "Spica by Edstellar" logotype — nowhere else |
| Language fallbacks | **Noto Sans JP**, **Noto Sans SC** | Japanese and Chinese text (loaded automatically) |

> Playfair Display is a logo font, not a heading font. Never use it for headings or body copy.

### Type Scale & Usage (website)

| Element | Size | Leading | Weight | Tracking | Typical use |
|---------|------|---------|--------|----------|-------------|
| H1 | `clamp(2.4rem, 5vw, 3.7rem)` (38–59px) | 1.05 | 600–700 | −0.035em | Page hero headline — one per page |
| H2 | `clamp(1.7rem, 3vw, 2.4rem)` (27–38px) | 1.12 | 600 | −0.025em | Major section headings |
| H3 | 1.25–1.5rem (20–24px) | 1.15 | 600 | −0.025em | Card titles, sub-sections |
| H4 | 1.1rem (18px) | 1.15 | 600 | −0.01em | Feature labels, accordion titles |
| Lead | 1.15rem (18px) | 1.65 | 400 | — | Intro paragraph under H1 |
| Body | 16px | 1.6 | 400 | — | All running copy |
| Small | 14px | 1.5 | 400 | — | Captions, footnotes, meta text |
| Eyebrow | 0.82rem (13px), UPPERCASE | — | 600 (Outfit) | 0.08em | Short label above a heading, in `clay-text` |

**Usage notes:**

- **H1**: one per page. Keep it under about 10 words. Many readers are reading in their second language.
- **Eyebrow labels**: Outfit, uppercase, 1–3 words, always **above** the heading. Spica uses Outfit here, not a mono font as Edstellar does.
- **Body copy**: 16px at 1.6 line-height. Don't make it smaller or tighter, especially in test instructions.
- **Test screens**: question text is at least 18px. Readability beats density during a test.

---

## 3. Colour Palette

> All values are exact copies of the current app tokens (`frontend/src/index.css`). In code, some app tokens still carry legacy Edstellar names (`navy`, `lime`). The **Token** column gives the real class name to use.

### Brand Colours — Light Theme ("Sunlit Clay")

| Name | Hex | Token (app) | Typical use |
|------|-----|-------------|-------------|
| **Clay** (primary) | `#A95F43` | `navy` / `sidebar` | Primary buttons, sidebar, active states, coloured bands |
| **Clay Deep** | `#8F4D34` | `navy-deep` | Button hover, clay-coloured text on light backgrounds, links |
| **Clay Soft** | `#DDA084` | `navy-soft` | Hero gradients, soft active states (no text on it in white) |
| **Clay Warm** | `#C97C5C` | `glow-navy` base | Decorative only: glows, illustrations |
| **Moss** (secondary) | `#4A6D3F` | `accent` / `success` | Secondary CTAs, badges, "passed" and correct states |
| **Moss Soft** | `#E3EAD9` | `accent-soft` | Success and badge backgrounds |

### Background Colours — Light Theme

| Name | Hex | Token | Typical use |
|------|-----|-------|-------------|
| `paper` | `#F3EBD8` | `paper` | Default page background |
| `paper-warm` | `#EFE4CC` | `paper-warm` | Alternating sections |
| `paper-cream` | `#EADFC4` | `paper-cream` | Richer sections, pull-quotes, footers |
| `surface` / `white` | `#FFFFFF` | `surface` | Cards, modals, forms, test question panels |

### Text Colours — Light Theme

| Name | Value | Token | Use |
|------|-------|-------|-----|
| `ink` | `#2E2419` | `ink` | Headings and body text (12.8:1 on paper) |
| `muted` | `#6B5F4F` | `muted` | Helper text, captions, secondary copy (5.2:1 on paper) |
| `muted-soft` | `rgba(107,95,79,0.75)` | `muted-soft` | Placeholders and disabled labels only, never real content |
| `on-clay` | `#FDFBF6` (cream) or `#FFFFFF` | `lime` | Text and icons on Clay (4.6–4.8:1) |

### Status Colours

| Name | Hex | Token | Use |
|------|-----|-------|-----|
| `success` | `#4A6D3F` | `success` | Correct answers, passed, saved |
| `warning` | `#8A5A12` | `warning` | Warning text and icons |
| `warning-soft` | `#F3E3C3` | `warning-soft` | Alert backgrounds with `ink` text (timer's last seconds, toasts) |
| `error` | `#B4523F` | `error` | Form errors and failed states only |

### Skill Colours (the four English skills)

| Skill | Light | Dark | Token |
|-------|-------|------|-------|
| Listening | Moss `#6E9660` | `#7FCB6B` | `listening` |
| Speaking | Ember `#D9713D` | `#C97C5C` | `speaking` |
| Reading | Wheat `#E0AA52` | `#FFCB66` | `reading` |
| Writing | Rose clay `#D98F72` | `#E08B9A` | `writing` |

> Skill colours are for **charts, icons, bars and tags only**, never for text. Always pair them with the skill's name or icon, because colour alone must not carry meaning.

### Lines & Dividers

| Name | Value | Use |
|------|-------|-----|
| `rule` | `rgba(46,36,25,0.08)` | Section dividers, card borders |
| `rule-strong` | `rgba(46,36,25,0.16)` | Table headers, input borders |

### Dark Theme ("Kiln Dusk")

Dark mode follows the user's system setting or their choice in the app. In dark mode **the roles swap**: moss becomes the primary colour and clay becomes the accent.

| Role | Hex | Token |
|------|-----|-------|
| Primary (bright moss) | `#7FCB6B` (hover `#63A857`, soft `#9DDB8C`) | `navy` |
| Accent (muted clay) | `#C97C5C` (soft `#3A281C`) | `accent` |
| Sidebar | `#1C2417` | `sidebar` |
| Page background | `#18140D` | `paper` |
| Sections | `#1E1810` / `#251F15` | `paper-warm` / `paper-cream` |
| Card surface | `#241E15` | `surface` |
| Text | `#F4E9D6` | `ink` |
| Muted text | `#B8A98F` | `muted` |
| Success / Warning / Error | `#7FCB6B` / `#FFCB66` / `#D9634A` | `success` / `warning` / `error` |
| Rules | `rgba(244,233,214,0.09)` / `0.18` | `rule` / `rule-strong` |

### Colour Rules — DO and DON'T

| Rule | Correct | Incorrect |
|------|---------|-----------|
| Small clay text on paper | `Clay Deep #8F4D34` (5.4:1) | `Clay #A95F43` — 4.0:1, fails for small text |
| Text on Clay buttons | Cream `#FDFBF6` or white | Ink, moss, or any other colour |
| Error text | `error` on white surfaces | `error` small text on paper (4.2:1) |
| Skill colours | Bars, icons, chart fills | Text in any size |
| Success | `moss` | Any other green |
| Page background | `paper` | Pure white (keep white for cards) |

---

## 4. Text on Clay & Dark Backgrounds

**On Clay (sidebar, primary buttons, coloured bands):**

- Text and icons use **cream `#FDFBF6`** (token `lime`) or white. Both pass WCAG AA.
- Secondary text on clay uses `rgba(255,255,255,0.9)`. Don't go lighter.
- Don't place moss, wheat or skill colours on clay.

**In dark mode (Kiln Dusk):**

- Headings and body use `ink #F4E9D6`, which is warm cream. Never pure white.
- Supporting text uses `muted #B8A98F` (8:1).
- Primary buttons are bright moss `#7FCB6B` with **dark text `#18140D`**, not white.
- Emphasis words in headings may use bright moss or muted clay.
- Dividers use the cream-based `rule` tokens. Never use an ink-based rule.

---

## 5. Emphasis & Accent

### Clay emphasis (light backgrounds)

- Highlight 1–4 key words in a heading using `Clay Deep #8F4D34` (website: `--clay-text`)
- Headings only, never body copy

### Moss = progress

- Reserve moss for **achievement**: passed, correct, completed, certified, level reached
- Don't use moss as a decorative accent, because users learn that green means "good result"

### The Wordmark

- **"Spica"** is set in Playfair Display, with **"by Edstellar"** smaller beside or under it
- On Clay or dark: white `#FFFFFF`, with "by Edstellar" at 75% opacity
- On light backgrounds: Ink `#2E2419` or Clay Deep `#8F4D34`
- Keep clear space around the logo equal to the height of the "S". Don't stretch, recolour with skill colours, or add effects.
- Organisations can apply their own branding inside the app (`useBranding`). That changes only their workspace; Spica's own website and marketing materials always use the Spica palette.

---

## 6. Spacing & Layout

### Maximum Content Width

- **Website:** 1180px, centred, with 16px side gutters on mobile
- **App:** fluid next to the sidebar. Reading text (test questions, reports) is limited to about 72 characters per line.

### Breakpoints (Tailwind defaults)

| Token | Value | Context |
|-------|-------|---------|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablet portrait |
| `lg` | 1024px | Laptop / tablet landscape |
| `xl` | 1280px | Desktop |

### Border Radius Standards

| Context | Radius | Token |
|---------|--------|-------|
| Focus rings, small tags | 6px | `radius-focus` |
| Inputs, small buttons, chips | 12px | `radius-input` |
| Cards, panels, modals, feature cards | 20px | `radius-card` |
| Pills, toggles, badges | 100px | `radius-pill` |

### Shadows & Effects

- Light mode is **flat**: one soft warm shadow on raised cards, `0 30px 60px -30px rgba(60,35,15,0.35)`
- Dark mode adds a subtle "shine" gradient on cards and buttons (`--shine`)
- Glows: `glow-accent` (moss at 10%) and `glow-navy` (clay at 14%), for hero backgrounds only

---

## 7. Do's and Don'ts — Quick Reference

| # | Rule |
|---|------|
| ✓ | **Clay is the primary colour in light mode; bright moss is the primary in dark mode.** |
| ✓ | **Use `paper #F3EBD8` as the page background** and white for cards and test panels. |
| ✓ | **Use Clay Deep `#8F4D34` for clay-coloured small text and links on light backgrounds.** |
| ✓ | **Keep moss for success and progress.** Green should always mean "good result". |
| ✓ | **Eyebrows are Outfit, uppercase, 1–3 words, above the heading.** |
| ✓ | **Show both light and dark versions** when reviewing new screens. |
| ✓ | **Write for B1-level readers** on learner-facing pages. |
| ✗ | **Never use plain Clay `#A95F43` for small text on paper.** It fails contrast. |
| ✗ | **Never use skill colours (listening, speaking, reading, writing) for text.** |
| ✗ | **Never use Edstellar navy `#0A1628` or lime `#C8F135` in Spica.** Spica has its own palette. |
| ✗ | **Never use Playfair Display outside the wordmark.** |
| ✗ | **Never use cold blues or pure black.** They break the warm Sage & Clay feel. |
| ✗ | **Never hardcode hex values in components.** Always use tokens. |
| ✗ | **Never rely on colour alone** to show right/wrong or skill. Add an icon or label. |

---

## 8. Accessibility Minimums

All Spica screens must meet **WCAG 2.2 AA**. Tests are high-stakes, so accessibility is a fairness issue, not a nice-to-have.

| Pair | Ratio | Result |
|------|-------|--------|
| Ink `#2E2419` on paper `#F3EBD8` | 12.8:1 | ✓ All text |
| Muted `#6B5F4F` on paper | 5.2:1 | ✓ All text |
| Muted on white | 6.2:1 | ✓ All text |
| White on Clay `#A95F43` | 4.8:1 | ✓ All text |
| Cream `#FDFBF6` on Clay | 4.6:1 | ✓ All text |
| Clay Deep `#8F4D34` on paper | 5.4:1 | ✓ All text |
| Clay `#A95F43` on paper | 4.0:1 | ⚠ Large text only (24px+, or 19px bold) |
| Moss `#4A6D3F` on paper | 5.0:1 | ✓ All text |
| White on Moss | 5.9:1 | ✓ All text |
| Warning `#8A5A12` on paper | 5.0:1 | ✓ All text |
| Error `#B4523F` on white | 5.0:1 | ✓ All text |
| Error on paper | 4.2:1 | ⚠ Large text only |
| Dark: Ink `#F4E9D6` on `#18140D` | 15.3:1 | ✓ |
| Dark: Muted `#B8A98F` on `#18140D` | 8.0:1 | ✓ |
| Dark: Moss `#7FCB6B` on `#18140D` | 9.3:1 | ✓ |
| Dark: Clay `#C97C5C` on `#18140D` | 5.7:1 | ✓ |
| Skill colours on white | 2.1–3.4:1 | ✗ Graphics only, always with a label |

**Also required:**

- Visible keyboard focus on every control (6px-radius focus ring)
- All test functions usable by keyboard. Timers are announced to screen readers.
- Alt text on all images; captions or transcripts for audio prompts where the test design allows
- Right-to-left layout for Arabic. Check Hindi, Telugu, Japanese and Chinese for line height and font fallback.
- Respect `prefers-reduced-motion`

---

## 9. AI Prompting Reference — For Section Creation

Include this context when using AI tools to create new pages or sections.

### Tech Stack

| | Website (`website/`) | App (`frontend/`) |
|---|---|---|
| Framework | Next.js 16 App Router, **TypeScript** | React 19 + Vite, **TypeScript** |
| Styling | Plain CSS with CSS variables in `app/globals.css` | Tailwind CSS v4; tokens in `src/index.css` under `@theme` |
| Icons | lucide-react | lucide-react |
| Languages | 17 locales (`lib/i18n/locales`) | i18next (`src/locales`) |

> The website uses its own Next.js version. Read `website/AGENTS.md` before generating code for it.

### Tailwind Colour Classes (app)

| Use | Class |
|-----|-------|
| Page background | `bg-paper` |
| Alternating section | `bg-paper-warm` / `bg-paper-cream` |
| Card / panel | `bg-surface` |
| Primary button / clay band | `bg-navy text-lime hover:bg-navy-deep` |
| Clay text on light | `text-navy-deep` |
| Headings & body | `text-ink` |
| Secondary text | `text-muted` |
| Success / secondary CTA | `bg-accent text-white`, `text-success`, `bg-accent-soft` |
| Warning / error | `text-warning`, `bg-warning-soft`, `text-error` |
| Skill fills | `bg-listening`, `bg-speaking`, `bg-reading`, `bg-writing` |
| Borders | `border-rule`, `border-rule-strong` |

### Font Classes (app)

| Use | Class |
|-----|-------|
| Headings, buttons, eyebrows | `font-display` (Outfit) |
| Body / UI | `font-body` (Inter) |
| Codes, IDs, timers | `font-mono` (IBM Plex Mono) |
| Wordmark only | `font-logo` (Playfair Display) |

### Radius Classes (app)

| Size | Class |
|------|-------|
| Inputs, chips | `rounded-[12px]` |
| Cards, panels | `rounded-[20px]` |
| Pills, badges | `rounded-full` |

### CSS Variables (website)

`--paper`, `--cream`, `--cream-2`, `--surface`, `--ink`, `--muted`, `--rule`, `--clay`, `--clay-deep`, `--clay-text`, `--moss`, `--moss-ink`, `--moss-bg`, `--band-a`, `--band-b`, `--on-band`, `--radius`, `--wrap`, `--shadow`, plus fonts `--font-display`, `--font-body`, `--font-logo`.

### Sample AI Prompt Template

> "Create a section for the Spica app (React 19 + TypeScript, Tailwind CSS v4) using these rules:
> - Brand palette 'Sage & Clay'. Use only tokens, never hex values.
> - Background: `bg-paper`; cards `bg-surface rounded-[20px] border border-rule`
> - Headings: `font-display font-semibold text-ink`; body: `font-body text-ink`; helper text: `text-muted`
> - Eyebrow above the heading: `font-display text-[0.82rem] uppercase tracking-[0.08em] text-navy-deep`
> - Primary button: `bg-navy text-lime hover:bg-navy-deep rounded-[12px]`
> - Use moss (`accent` / `success`) only for success and progress
> - Must work in dark mode (tokens switch automatically) and meet WCAG AA
> - All visible text goes through i18n (`t('...')`), no hardcoded strings
> - Icons from lucide-react"

---

## Appendix — Website Alignment Needed

The website's 16 Nov 2026 visual refresh uses slightly different values from the app. To make the app the single source of truth, update `website/app/globals.css`:

| Token | Website now | Change to (app) |
|-------|-------------|-----------------|
| `--paper` | `#FCFAF6` | `#F3EBD8` |
| `--cream` | `#F6EFE4` | `#EFE4CC` |
| `--cream-2` | `#E6D8BB` | `#EADFC4` |
| `--ink` | `#1D1712` | `#2E2419` |
| `--muted` | `#6B5D4E` | `#6B5F4F` |
| `--clay` | `#B4623E` | `#A95F43` |
| `--clay-deep` / `--clay-text` | `#8F4526` | `#8F4D34` |
| `--band-a` → `--band-b` | `#B5694A` → `#9C5637` | `#A95F43` → `#8F4D34` |
| `--moss-ink` | `#4B6E3F` | `#4A6D3F` |
| `--radius` | `20px` | `20px` ✓ |

The website also lacks IBM Plex Mono and a dark mode. Both are optional for launch.
