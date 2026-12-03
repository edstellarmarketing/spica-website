# Pre-employment screening — final content (stage 5)

Page: Pre-employment screening · URL `/use-cases/pre-employment-screening` · Primary keyword: **pre-employment English test**
Written 2 December 2026 · US English · batch 4 (hands-free run, pre-approved by the user in chat on 2 December 2026)

## Head

- **Title (52):** Pre-Employment English Test for Hiring Teams | Spica
- **Meta description (146):** Run a pre-employment English test before the interview. Set a CEFR level per job, invite up to 200 candidates and read proctored reports by skill.
- **Breadcrumbs:** Home › For Organizations › Use cases › Pre-employment screening
- **Structured data:** Organization, BreadcrumbList, Service, HowTo, FAQPage (7 questions)
- **Hero visual:** decorative sample card (aria-hidden, made-up data); no image file, so no alt text needed
- **Hero buttons:** Book a demo → /demo · See a sample report → /samples (hub: See sample reports)

## 1 · Hero

- **H1: Pre-employment English test: check English before the interview**
A pre-employment English test checks a candidate's English before the interview. With Spica, you set the CEFR level each job needs. Candidates take a proctored test online. AI scores each answer, and people check every flag. Then you meet only the people whose English fits the role.
No test center · Nothing to install · Candidates don't need an account

## 2 · H2: Why check English before the interview?

Because interviews take time, and many are spent on candidates whose English is not good enough for the role.
A CV that says "fluent English" does not show a level. Interviewers also judge English in different ways. A test gives every candidate the same questions, the same timers and the same scale.

**H3: Test only what the job needs**
Use an English test when the work really depends on English. Set the level from the real tasks of the job, and use the same test and level for everyone who applies. Check local hiring rules with your legal team.

## 3 · H2: How does pre-employment English screening work?

Candidate English screening with Spica takes three steps.

**H3: Create a job opening**
Choose the test and the minimum level the role needs. For example, a voice role might need B2.

**H3: Invite candidates**
Invite them one by one, from a spreadsheet of up to 200, or with a public link on job websites.

**H3: Read results and decide**
Compare candidates and check integrity. Then record your decision: shortlisted, hired or rejected.
On the Enterprise plan, you can connect your hiring system with the [Spica API and webhooks](/developers).

## 4 · H2: Which pre-employment English test should candidates take?

Pick the English test for hiring that matches the work. Each one gives a Spica score from 10 to 90 and a CEFR level for each skill it tests.

| Test | Best for | Skills | Time | Credits per candidate |
|---|---|---|---|---|
| [English 4 Skills Essentials](/tests/english-4-skills-essentials) | Most roles that need one reliable level | All 4 | 30–50 min | 3 |
| [Speaking & Listening](/tests/speaking-and-listening) | Call centers, customer service, voice roles | Speaking, listening | 20–35 min | 2 |
| [English Writing](/tests/writing) | Email and chat support, office roles | Writing, reading, listening | 30–50 min | 2 |
| [Professional English](/tests/professional-english) | Client-facing staff and managers | All 4 | 45–70 min | 4 |
Not sure which level to set? See what each [CEFR English level](/levels) can do at work.

## 5 · H2: What do candidates see?

A short, clear English proficiency test for job applicants, taken from home.
Good candidates often have other offers. So the test should be simple to start and fair to take.
- **One link.** Candidates open their personal link. They don't need an account.
- **A quick check first.** A short sample tests the camera, microphone and screen sharing.
- **The same rules for all.** Each question has its own timer, and each recording plays once.
- **Help before the test.** Candidates can read [what to expect](/invited) and practice with [test prep](/tests/prep).

## 6 · H2: What does a candidate report show?

More than one score. Each report helps you decide and plan the interview.
- **A level for each skill**, with the Spica score overall and per skill.
- **Recordings of spoken answers**, so you can listen for yourself.
- **Interview questions** aimed at the weakest skill.
- **An integrity review** with snapshots, recordings and a timeline.
- **A link to share** the report with a hiring manager.
[Open the sample reports](/samples)

## 7 · H2: How does Spica keep results honest and fair?

AI scores the answers. People make the decisions that matter. Nobody is failed by a machine.

**H3: Before the test**
A system check tests the camera, microphone and connection. Candidates show an ID document and a photo.

**H3: During the test**
Camera snapshots and screen recording run. Each recording plays once, and leaving the test window is recorded.

**H3: After the test**
Trained reviewers check every flag. A candidate can ask once for a person to review a result.
Levels follow the [Common European Framework of Reference (CEFR)](https://www.coe.int/en/web/common-european-framework-reference-languages). Face and voice checks need separate consent. Read about [test quality](/test-quality) and [security and privacy](/security).

## 8 · H2: Results from hiring teams

We will share real results here once customers approve them. Until then, the best proof is your own pilot.
Organizations can ask for a 30-day pilot with 10 licenses. Test your next job opening and compare the results with your interviews.
[Case study — needs a real customer result and written approval]
[Customer quote — needs approval]
This space is kept for a named hiring team, its role, the level it set and what changed.

## 9 · H2: Questions hiring teams ask

- **Q: What is a pre-employment English test?**
  A: It measures a job candidate's English before the interview. Spica gives a CEFR level for each skill, so you can check it against the level the job needs.
- **Q: Do candidates need an account?**
  A: No. Each candidate gets a personal link by email, or applies through the job's public link.
- **Q: How long does the test take?**
  A: It depends on the test. Speaking & Listening takes 20–35 minutes. English 4 Skills Essentials takes 30–50 minutes. Professional English takes 45–70 minutes.
- **Q: How does Spica stop cheating?**
  A: Camera snapshots, ID and face checks, screen sharing and a timeline of the test. People review every flag, and nothing fails anyone automatically.
- **Q: What if a candidate never starts the test?**
  A: Credits for invitations that expire unused go back to your balance. So do credits for tests stopped before the first question.
- **Q: Can hiring managers see the results?**
  A: Yes. You can share a candidate's report with a hiring manager by link.
- **Q: What do candidates need to take the test?**
  A: A laptop or desktop with a camera, a microphone and an up-to-date browser. They also need a stable connection and a quiet room.

## 10 · H2: Interview only candidates whose English fits

See a candidate report and the recruiter screens in a short demo.
Related: [High-volume hiring](/use-cases/high-volume-hiring) · [Campus hiring](/use-cases/campus-hiring) · [Recruiters and staffing](/organizations/recruiters) · [BPO and contact centers](/organizations/bpo-contact-centers) · [All use cases](/use-cases)
Last updated: 2 December 2026
---
## Check results (`content_check.py`, final run on the built page)

| Check | Target | Result |
|---|---|---|
| Flesch Reading Ease (prose) | ≥ 60; no section < 50 | **73.2** (fairly easy); lowest section 65.4 (How does Spica keep results honest and fair?) |
| Average sentence length | ≤ 18 words | **9.2** words; 0 sentences over 25 |
| Primary keyword density | 0.5–1.5 % | **1.19 %** (4 uses in 1,010 words) |
| Primary placement | title, meta, H1, first 100 words, one H2 | **All OK** |
| Secondary keywords | 1–3 uses each | English test for hiring 1 · candidate English screening 1 · pre-employment English screening 1 · English proficiency test for job applicants 1 |
| Title / meta length | ≤ 60 / ≤ 155 | **52 / 146** |
| Word count | — | **1,010** (main content) |

## AEO / GEO checklist

- [x] Answer block (48 words) directly under the H1, quotable on its own
- [x] Question headings with the direct answer first: Why check English…? · How does … screening work? · Which … test should candidates take? · What do candidates see? · What does a candidate report show? · How does Spica keep results honest and fair?
- [x] Citable facts, one per sentence: up to 200 invites per spreadsheet, test minutes (20–35, 30–50, 45–70), credits per candidate (2 / 3 / 4), 10–90 scale, CEFR per skill, 30-day pilot with 10 licenses, credits returned for unused invitations
- [x] Lists (steps, report contents, candidate experience) and a test comparison table
- [x] Entity clarity: Spica by Edstellar; fair-use note (test only what the job needs; check local hiring rules)
- [x] Authoritative outbound link: Council of Europe CEFR
- [x] FAQ (7) → FAQPage JSON-LD; plus Organization, BreadcrumbList, Service, HowTo
- [x] Visible "Last updated: 2 December 2026"
- [x] Internal links: 4 test pages, /levels, /samples, /invited, /tests/prep, /developers, /test-quality, /security, /demo, related use cases, /organizations/recruiters, /organizations/bpo-contact-centers, /use-cases

## Placeholders and decisions still open

- `[Case study — needs a real customer result and written approval]` (results section)
- `[Customer quote — needs approval]` (results section)
- Credits per candidate are shown (from `tests.ts`); credit prices are not shown because `SHOW_PRICES` is false.
- Fair-use note ("Check local hiring rules with your legal team") — legal may want to review the wording.
- All facts come from `website/lib/solutions.ts`, `solutionExtras.ts`, `tests.ts`, `prices.ts` and the live site's FAQ, home and developers pages. No results, customers or statistics were invented.
