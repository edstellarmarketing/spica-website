# Developers page — final content (stage 5)

Page: Developers (API) · URL `/developers` · Primary keyword: **English test API**
Written 2 December 2026 · US English · built page: `content/developers/developers.html`

## Head

- **Title (48):** English Test API, Webhooks, SSO and SCIM | Spica
- **Meta description (149):** The Spica English test API: add learners, invite candidates and read CEFR results. Signed webhooks, SAML or OpenID Connect sign-in and SCIM accounts.
- **Structured data:** Organization, BreadcrumbList, WebAPI, FAQPage (6)
- **Breadcrumbs:** Home › Resources › Developers

## Page copy (section by section)

Price figures are marked ⟦price: …⟧ and are shown only if prices are switched on (`SHOW_PRICES`); the ⟦no-price line: …⟧ text shows while prices are hidden.

Developers
# H1: The Spica English test API
The Spica English test API connects Spica to your HR, learning and hiring systems. Use it to add and deactivate learners, invite candidates and read CEFR results. Signed webhooks tell your systems when things change. Company sign-in (SSO) and automatic accounts (SCIM) are part of the Enterprise plan.
[Talk to us about Enterprise](/contact)[See the endpoints](#endpoints)
What you can connect
- **REST API** with a spec file for code tools
- **Webhooks** signed with HMAC-SHA256
- **SSO** with SAML 2.0 or OpenID Connect
- **SCIM 2.0** for automatic accounts
REST API

## H2: What can the English test API do?
It works as an English proficiency API: it manages learners and reads their results. For recruitment, it also invites candidates and reads their test results. Every call is limited to your own organization.
| Method | Path | What it does | Scope |
|---|---|---|---|
| GET | /learners | List learners. Filter by batch or status, up to 500 a page. | read |
| GET | /learners/{id} | One learner, by ID or participant ID, with their latest CEFR level. | read |
| POST | /learners | Add a learner and send an invite email. | write |
| POST | /learners/{id}/deactivate | Deactivate a learner. Unstarted license months go back to the pool. | write |
| GET | /batches | List batches. | read |
| GET | /certificates | List certificates issued to your learners. | read |
| GET | /analytics/summary | An activity summary for your organization. | read |
| GET | /jobs | Recruitment: list job openings. | read |
| POST | /jobs/{id}/assessments | Recruitment: invite up to 100 candidates to a job's test. | write |
| GET | /assessments | Recruitment: list tests by job, status or email. | read |
| GET | /assessments/{id} | Recruitment: one test with its CEFR level, Spica score, skills and hiring decision. | read |
All paths start with /api/v1 on your Spica address: [API base URL]. The recruitment calls work only for organizations that use Spica for hiring.
Get started

## H2: How do I connect to the API?
Create a key, send it with each request, and read the results as JSON.

### H3: Create a key
An admin creates an API key in Spica, under Settings › Developers. Choose read, or read and write.

### H3: Send it
Send the key in the Authorization header as a Bearer token. Keys start with spk_.

### H3: Page through
Lists return a nextCursor. Send it back to get the next page.
Example: list active learners
curl "[API base URL]/api/v1/learners?status=active&limit=100" \ -H "Authorization: Bearer spk_your_key"
Each key can make 120 requests a minute. Admins can revoke a key at any time.
Webhooks

## H2: Which webhook events does Spica send?
Spica sends 13 events. Each one is a JSON POST to your URL with an ID, the event name, the time and the data.
| Group | Events |
|---|---|
| **Learners** | learner.created · learner.deactivated · learner.reactivated · learner.deleted · learner.moved |
| **Licenses** | license.assigned · license.reclaimed |
| **Batches and certificates** | batch.completed · certificate.issued |
| **Recruitment** | assessment.invited · assessment.completed · assessment.decided · assessment.expired |
- Every delivery is signed. Check the X-Spica-Signature header against your webhook secret.
- A failed delivery is retried up to 6 times, with a growing wait.
- After 20 failed deliveries in a row, Spica turns the webhook off and tells your admins.
- Admins can send a test delivery from Spica at any time.
Check a signature (Node.js)
// Header: X-Spica-Signature: t=<unix time>,v1=<hex> const [t, v1] = header.split(",").map((p) => p.split("=")[1]); const expected = crypto.createHmac("sha256", secret) .update(`${t}.${rawBody}`).digest("hex"); const ok = crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(v1));
Identity

## H2: Company sign-in (SSO) and automatic accounts (SCIM)
People sign in with the account they use at work. Your directory adds and removes learners for you.

### H3: Company sign-in
- SAML 2.0 or OpenID Connect
- Works with Okta, Microsoft Entra ID, Google Workspace, Auth0 and OneLogin
- It works for email domains you have checked

### H3: Automatic accounts (SCIM 2.0)
- Your identity provider creates, updates and deactivates learners
- An admin creates the SCIM token in Spica
- Removing a person deactivates them and keeps their history
- Groups are not supported: you manage batches in Spica
Read more about [security and privacy](/security).
Plan

## H2: Who can use the API?
This language assessment API is for teams on the Enterprise plan. That plan also adds two-step sign-in rules, IP limits and data controls. See [pricing](/pricing) for the plans.

### H3: Companies
Add learners from your HR system and send results to your learning system.
[Spica for companies →](/organizations/companies)

### H3: Recruiters
Invite candidates from your hiring system and read their results when they finish.
[Spica for recruiters →](/organizations/recruiters)

### H3: Universities
Keep student accounts in step with your directory through SCIM.
[Spica for universities →](/organizations/universities) FAQ

## H2: Developer questions

**Q:** Which plan includes the API?
The Enterprise plan. It includes the API, webhooks, SSO and SCIM. Keys stop working if an organization leaves that plan.

**Q:** Is there an OpenAPI description?
Yes. Spica serves an OpenAPI 3.1 file at /api/v1/openapi.json. You can use it with API clients and code generators.

**Q:** What is the rate limit?
120 requests a minute for each API key. Over the limit, the API answers with status 429.

**Q:** Can our hiring system invite candidates?
Yes, if your organization uses Spica for recruitment. Send up to 100 people a call to a job opening. Each invitation uses credits, and people already invited are skipped.

**Q:** Do you have ready-made ATS apps?
Not today. Connect your hiring or HR system with the REST API and webhooks.

**Q:** What happens when our directory removes someone?
SCIM deactivates the learner in Spica. They lose access, but their history and license records are kept. Deleting data is a separate step.

## H2: Connect Spica to your systems
Tell us what you want to connect. We'll show you the API in a demo.
[Talk to us](/contact)[Book a demo](/demo)
Last updated: 2 December 2026

---

## Check results (`content_check.py`, final run)

| Check | Target | Result |
|---|---|---|
| Flesch (prose) | ≥ 60; no section < 50 | **70.4**; lowest 60.0 (webhooks) |
| Average sentence | ≤ 18 | **9.3**; the only "sentence" over 25 words is the Node.js code sample |
| Primary density | 0.5–1.5 % | **0.95 %** (3 uses, 950 words) |
| Primary placement | title, meta, H1, first 100, one H2 | **All OK** |
| Secondary | 1–3 each | English proficiency API 1 · language assessment API 1 · webhook events 1 · SSO and SCIM 1 · OpenAPI 3 |
| Title / meta | ≤ 60 / ≤ 155 | **48 / 149** |

## Codebase evidence for every claim

| Claim | Source |
|---|---|
| 11 REST routes, scopes read/write, 500 per page, 100 candidates per call | `backend/src/api/v1.ts`, `api/openapi.ts` |
| `spk_` Bearer keys, created in Settings › Developers, revocable; Enterprise only | `api/keys.ts`, `api/manage.ts`, `plans/config.ts` |
| 120 requests a minute per key, status 429 | `api/v1.ts` (express-rate-limit) |
| OpenAPI 3.1 at `/api/v1/openapi.json` | `api/v1.ts`, `api/openapi.ts` |
| 13 webhook events; `X-Spica-Signature: t=…,v1=…` HMAC-SHA256 of `t.rawBody` | `api/openapi.ts` |
| 6 delivery attempts; disabled after 20 failures in a row, admins notified; test delivery | `webhooks/service.ts`, `api/manage.ts` |
| SAML 2.0 and OpenID Connect; verified email domains | `sso/saml.ts`, `sso/oidc.ts`, `sso/routes.ts`, `sso/service.ts` |
| Okta, Microsoft Entra ID, Google Workspace, Auth0, OneLogin | `frontend/src/components/SsoSettingsSection.tsx` |
| SCIM 2.0 Users; no Groups; delete = deactivate, history kept; SCIM token created by admin | `sso/scim.ts`, `sso/routes.ts` |
| Enterprise also adds required two-step sign-in, IP limits, data governance | `website/app/(site)/pricing/page.tsx` |

## AEO / GEO checklist

- [x] 51-word answer block under the H1
- [x] Question headings: What can the English test API do? · How do I connect to the API? · Which webhook events does Spica send? · Who can use the API?
- [x] Citable numbers, one per sentence; endpoint and event tables
- [x] Honest limits: Enterprise only, recruitment calls need the hiring product, no SCIM groups, no ready-made ATS apps
- [x] WebAPI, FAQPage, Organization, BreadcrumbList; Last updated: 2 December 2026
- [x] Internal links: /pricing, /security, /contact, /demo, /organizations/companies, /organizations/recruiters, /organizations/universities

## Placeholders and decisions still open

- [API base URL]
- Versioning / deprecation policy (removed from the copy: not in the codebase)
- Publish the OpenAPI file publicly or not
- No endpoints, integrations or customers invented
