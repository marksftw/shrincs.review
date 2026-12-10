# 5034 — merge-queue eligibility and API calls

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 REQ-751, REQ-752, REQ-753, REQ-755, REQ-762, REQ-564; 03 §2.3 D step 6, §3.2 (merge-queue row), T-31

## Context
The spec says merge-queue adds PRs "whose required checks pass" to GitHub's merge queue and never merges
platform PRs (REQ-753), while REQ-755 says CODEOWNERS-approved `baseline/` PRs are enqueued. GitHub REST has no
merge-queue endpoint.

## Decision
- A PR is enqueued only when all of these hold: it is open, not a draft, and based on `main`. It carries none of
  `hygiene:lease-unverified` (held until the reconciler links it, REQ-564), `hygiene:conflict`,
  `hygiene:superseded` or `kind:platform`. The newest `shrincs-gate` check run on the head SHA from App
  `shrincs-review-bot` is `completed/success`. It is not already in the queue. GitHub reports `mergeable: true`
  (not `dirty`), and the head SHA is unchanged since the check was read. It touches no platform path from
  `policy/paths.yaml` other than `baseline/**`.
- Enqueue uses GraphQL `enqueuePullRequest(pullRequestId, expectedHeadOid = checked SHA)`. Squash-only and
  batching (≤ 50 / 15 min) are repo merge-queue settings, not code. No approve, merge, push or ruleset call
  exists in the port.
- Webhook-triggered runs carry the NormalizedEvent; when it names a PR only that PR is checked. Scheduled runs
  scan open PRs oldest first. Each run makes at most 120 GitHub calls (≈ 480/h at 4 runs/h, inside the 10 %
  merge/sweep share of REQ-762) and enqueues at most 50 PRs. A truncated run continues on the next one.

## Consequences
- `broker-merge` must allow GraphQL with its token (contents:write + pull_requests:write are enough for
  `enqueuePullRequest`; UNVERIFIED against GitHub docs).
- webhook-ingest does not route to merge-queue yet. A `check_run.completed` for `shrincs-gate` → merge-queue
  route is a follow-up for that package.
