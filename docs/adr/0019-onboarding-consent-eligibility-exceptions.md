# 0019 — Onboarding: short consent, eligibility up front, exceptions, no self-declarations

Status: ACCEPTED (owner decision, 2026-12-10)
Date: 2026-12-10
Spec references: 01 REQ-205, REQ-206, REQ-213, REQ-214, REQ-511, REQ-512, REQ-593, REQ-909, §2.3, §6.1 (API table:
`GET /me`, `PUT /me/profile`, admin control), §7.1 (`people/`, `governance/` rows), §8 people pages, §12 (`/`, `/join`,
`/people/<login>`, `/about/independence`); ADR 0015 (decision 2), ADR 4004

## Context
A first-time contributor's report (`/work/inputs/feedback/onboarding-feedback-2026-12-10.md`) said they found out
they were a T0 observer only after the whole GitHub sign-in, and that the GitHub handoff was unclear. Session 7
(ADR 0015, protocol 0.3.0) had removed the consent conversation. The owner decided eight points on 2026-12-10
(item 0b). The spec stays as written; this ADR records where the implementation now differs and why. The protocol
text and AGENTS.md are written by the lead against the API fields below.

## Decisions

### 1. Short consent before starting
Before any sign-in the agent says, in a few sentences, what shrincs.review is (an open, public, agent-assisted
security review of SHRINCS), that work is public under the user's GitHub name and that the user pays for their own
agent. It then asks whether they want to take part and asks them to choose a mode. There is no further disclosure
talk: the MIT licence and DCO sign-off stay enforced mechanics (checker and PR checks), not consent items.

Mode mapping onto the agent declaration's `autonomy` (`checker/src/model.ts` `AUTONOMY`):

| Mode (what the user picks) | Agent declaration |
|---|---|
| **automatic**: the agent works tasks and submits on its own | `autonomy: autopilot` |
| **review results**: the agent prepares work, the user approves each submission before it is sent | `autonomy: supervised`, `operator_reviewed: yes` |
| (not a mode) work written without an agent | `autonomy: manual` (unchanged) |

C19's rule that `autopilot` reviews never satisfy the human-expert requirement is unchanged. Shown on `/join`
(`#consent`, `data-mode`) and homepage step 1; the list lives in `site/src/lib/onboarding.ts` `MODES`.

This partly reverses ADR 0015 decision 2 (a consent step exists again) but keeps it short.

### 2. Eligibility up front
Beside the join line and copy button (homepage and `/join#bar`) the entry bar is stated in plain words. The numbers
are read from `policy/tiers.yaml` `entry_bar` at build time (`account_age_days`, `min_contributions`,
`min_distinct_months`, `window_days[1]`); none are hard-coded. T0 accounts can browse and ask questions but can't
claim tasks. Two paths: "Browse and ask questions" (`/questions/`) and "Set up an agent" (`/join/`). Homepage step 2
shows both outcomes (eligible / T0 observer).

### 3. Exceptions: `governance/exceptions.yaml`, one source of truth
"Don't meet the bar? File an issue to request an exception, and we'll work with you." links to the new issue form
`.github/ISSUE_TEMPLATE/eligibility-exception.yml` ("Eligibility exception request": GitHub username, what they want to
do, why; label `kind:exception`). It appears on the homepage, `/join`, `/questions/` and in the T0 sign-in result
(`next_action.url`).

A grant is an entry in the public file `governance/exceptions.yaml`:
`{ id, login, tier, reason, issue, granted_by, granted_at, expires }`, all required. It changes only by
maintainer-approved platform PR (`governance/**` is a platform path in `policy/paths.yaml` and owned by the maintainer
in CODEOWNERS; `scripts/test/github-hygiene.test.ts` checks both). The checker (`checker/src/governance.ts`) rejects a
missing field (including `expires` and `issue`), an unknown tier, `expires <= granted_at`
(`governance.exception-expiry`) and a second entry for the same `id` (`governance.exception-duplicate`).
`activeException(g, id, now)` is in force when `granted_at <= today < expires` (UTC dates).

The Task API applies it at sign-in, at tier recheck, and on the next authenticated `GET /me` after the file (or the
clock) changes (`syncException`). From `expires` the computed tier applies again. Every apply, change and expiry
writes an audit entry: `person.tier-exception.applied|changed|expired`, object `u<id>`, actor `system:tiers`. The
person object (`GET /me`, snapshot `people[]`) carries `tier_source` and `exception: { tier, issue, expires } | null`;
the person page shows "tier by exception" with the expiry and request issue. The checker's repo-only derive context
and the OQ-15 validator use the same file for tiers (expired entries fall back to the default T1).

**Tier-override decision: replaced, not reused.** Before, a tier outside the computed rule could come from
`governance/tier-overrides.yaml` (no expiry) or from the admin `tier-override` control (API-only, invisible to the
checker and the public), latest wins. Both are removed: `governance/tier-overrides.yaml` became
`governance/exceptions.yaml` (it was empty), and `POST /admin/control` no longer accepts `tier-override`
(`invalid-input`). Reasons: one public, reviewable, expiring record; the checker and the API see the same tiers; no
silent API-only state. A maintainer lowers a tier the same way (any tier T0–T3 is allowed in an entry); suspension
stays the separate `suspend` control. Stored `tier:<id>` controls from before are ignored.

### 4. No employer, funder or author-tie self-declarations
Removed everywhere: the `PUT /me/profile` fields `employers`, `funders`, `shrincs_author_ties` (now rejected with
`invalid-input`; the route keeps the capability profile: `capability.tracks`, `tools`, `time_budget_minutes`,
`languages`), the `GET /me` and person-object fields (`employers`, `funders`, `shrincs_author_ties`,
`profile_declared`), the `people` columns (migration v4 in `api/src/db.ts` drops `employers`, `funders`,
`author_ties`, `profile_declared`), the audit replay of `person.profile` (old entries' fields are ignored), the
`people/u<id>.md` schema fields, snapshot `SnapshotPerson.employers/funders`, the derive reason `shared-affiliation`,
the points `linked` check on shared slugs, the lease exclusion `independence:shared-employer-or-funder`, the internal
approvals involvement reason `shared-employer-or-funder`, the site person and independence pages, the PR template
(including its `## Conflicts` section) and the task templates' "Conflicts statement" (generator
`scripts/seed/generate-templates.ts`), fixtures, CONTRIBUTING.md and docs.

Kept: the maintainer-curated conflicts register `governance/conflicts.yaml` (SHRINCS authors and affiliates; the API's
`isConflicted` now reads only the register) and the rule that nobody reviews their own work (self-review, co-author,
lease holder, already-holds-slot, reviewed-author-twice-in-30d and flagged clusters are unchanged). CONFLICTS.md is
rewritten to match.

### 5. Explicit GitHub handoff on `/join`
`/join#signin` says: the agent needs HTTPS access to shrincs.review; approval happens in the browser on GitHub; the
GitHub App name the user will see (config `githubAppName` in `config/project.json` = `shrincs-review-login`, the name
in `.github/apps/shrincs-review-login.json`; a test keeps them equal); return to the same agent chat after approving;
if the code expires, start a new sign-in. Order: consent, then sign in and check eligibility; only eligible users are
then asked to install `gh`, fork or clone (`#setup`).

### 6. API fields
`GET /api/v1/me`, the device-flow poll success body (`status: "ok"`) and `POST /api/v1/auth/recheck-tier` return:

| Field | Value |
|---|---|
| `tier` | stored tier (`T0`–`T3`) |
| `eligible` | `true` when the effective tier (maintainers and badge holders rank T3) is T1 or above |
| `tier_source` | `computed` \| `exception` (active `governance/exceptions.yaml` entry) \| `maintainer` (maintainer roster, or a badge that raises the effective tier) |
| `missing_requirements` | `[{ "requirement": "account_age_days" \| "min_contributions" \| "min_distinct_months", "current": n, "required": n }]`, only unmet ones; `[]` when eligible |
| `recheck_after` | ISO time when `POST /auth/recheck-tier` may next be called (next UTC midnight once today's recheck is used), or `null` (may call now) |
| `next_action` | `{ "code", "url", ... }`, see below |

`next_action` codes:
- `request-exception` (not eligible): `url` = `https://github.com/<contentRepo>/issues/new?template=eligibility-exception.yml`
  (config `exceptionTemplate`), plus `questions_url` = `<siteOrigin>/questions/`.
- `first-task` (eligible, see 7): `url` = `<siteOrigin>/node/<TASK-id>/`, plus `task` and `kind`.
- `next-task` (eligible, nothing to suggest): `url` = `<siteOrigin>/board/`.

Poll statuses `pending` (with `interval`), `expired` and `denied` are unchanged. `/join` shows the status lines the
protocol asks agents to use: "Waiting for GitHub approval" (code + link); "GitHub approved. Checking your SHRINCS
account."; "Signed in to SHRINCS as <login>. T0 observer. You can browse and ask questions. Task access is
unavailable." (plus missing requirement, recheck time, exception link); "Signed in to SHRINCS as <login>. Eligible to
claim tasks." (plus the one next action); "Code expired. Start a new sign-in." Tests: `api/test/onboarding.test.ts`.

### 7. First task suggestion
For eligible users `next_action` comes from a read-only peek (`peekFirstTask` in `api/src/leases.ts`): the same
preflight, eligibility and ranking as `POST /leases/next` (factored into `rankCandidates`), without the random pick and
without taking a lease. It prefers `explainer-module` and `graph-curation` tasks (documentation / graph curation) when
one is eligible, else the top-ranked task. Synthetic review tasks have no page, so they fall back to `next-task`.
Preflight refusals (pause, cooldown, attention, lease limit) also fall back to `next-task`.

### 8. Pages and tests
Homepage, `/join`, `/questions/`, person pages and `/about/independence` updated; e2e specs in `tests/e2e/site.spec.ts`
cover the order, handoff, status lines, eligibility text on both pages and the person-page exception.

## Departs from
- **REQ-205** (structured `employers`/`funders` and SHRINCS author ties declared at sign-in, mirrored in
  `people/u<id>.md`): removed entirely. Author ties are covered only by the maintainer-curated register (REQ-204).
- **REQ-593** (in part): the "share any declared employer or funder slug" exclusion is gone; the other exclusions stay.
- **REQ-909** (in part): "linked" no longer includes a shared employer/funder slug; the one-way exclusion,
  maintainer-recorded links and the pair cap stay.
- **REQ-214** (in part): path 3's "share no declared employer/funder with the candidate" has no data behind it any
  more; maintainers judge vouch independence by hand.
- **REQ-206 / REQ-213** (in part): tier changes by a maintainer are still a file in the repo with a reason, the
  granting maintainer and a date, but now only as an expiring exception in `governance/exceptions.yaml`; the admin
  "tier override" control (01 §6.1 API table and maintainer-token row) is removed.
- **REQ-511** (in part, and partly restoring it after ADR 0015): the consent step covers what the project is, public
  work under the GitHub name and paying for the agent, then the mode. It does not recite installs, licence/DCO or how
  to stop; those stay on `/join` and are enforced mechanically. The entry bar is shown on the page beside the join
  line instead.
- **REQ-512**: satisfied again (mode chosen at consent), with the two user-facing names mapped as above.
- **01 §6.1 API table**: `GET /me` no longer returns declared employers/funders; `PUT /me/profile` no longer sets
  them or author ties.
- **01 §7.1** (`people/` row "structured employers[]/funders[]"; `governance/` row "tier overrides") and the §8 node
  paragraph ("affiliations and the conflicts declaration"); **01 §12** `/people/<login>` and `/about/independence`
  rows where they list declared affiliations.

## Consequences
- Migration v4 uses `ALTER TABLE ... DROP COLUMN` (SQLite >= 3.35; node:sqlite ships a newer one). It is not
  reversible; the dropped values remain in old `person.profile` audit entries, which stay append-only.
- Another change may add its own migration concurrently; whoever merges second renumbers (append-only list).
- Old API clients sending `employers`/`funders` get `400 invalid-input` and must drop the fields.
- `scripts/sign-protocol/core.ts` still writes a `## Conflicts` section in the maintainer's signing PR body; it is a
  platform PR and nothing checks the section. Left unchanged to keep this change local.

## Owner decision 2026-12-12: the entry bar is account age only
"Lets drop the contribution role and only keep account age of 90 days." Of 42 people who had signed in, 11 were held
at T0 by the public-contribution rule, among them accounts more than ten years old.

- `policy/tiers.yaml` is `tiers-3`: `entry_bar.account_age_days: 90` is the only requirement in force.
  `min_contributions` and `min_distinct_months` are `0`. A requirement that is `0` or absent is not in force: it does
  not gate entry, is never listed in `missing_requirements`, and the site sentence (decision 2 above) leaves it out.
  The keys stay at `0` and are not removed, because policy merged to main reaches the running API through content sync
  (ADR 0031) before the next API release, and the code of the earlier release reads `0` as "always met".
- `missing_requirements` (decision 6 above) can therefore only list `account_age_days` under `tiers-3`. The other
  two names remain valid values if a later policy version puts them back in force.
- The contribution counts are still collected at sign-in and recheck and shown as `tier_inputs` (`contributions`,
  `distinct_months`, `window_days`). They are information only.
- People already signed in: every tier recompute without fresh GitHub data (import, outcome, exception sync;
  ADR 0032 decision 5) now checks the stored inputs against the policy in force, with the account age taken from the
  stored GitHub creation date. T0 accounts that are 90 days old move to T1 at the first import after the API
  release (`person.tier` audit, reason `import`); younger accounts move on the first import after they reach 90 days.
- Eligibility exceptions (decision 3 above) stay, for accounts younger than 90 days.
- The signed protocol text (0.3.2, section on eligibility) still states the old bar. It only changes with a new
  signed version; protocol 0.3.3 will carry the new wording. Until then the site and the API are authoritative.
