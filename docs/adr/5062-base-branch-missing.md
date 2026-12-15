# 5062 — Lambdas before `main` exists

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 D (hygiene, merge-queue, sweeper), §3.2; 01 REQ-741, REQ-762

## Context
On staging, `hygiene` failed every event with `GET .../git/ref/heads/main -> 404`, because the content repository
has no `main` yet. That is expected until the first push. Hygiene is invoked asynchronously (by webhook-ingest
and the reconciler), so each failure became a FunctionError plus two Lambda retries. Hygiene loads the trusted
policy for every routed event kind (PRs, checks, workflow runs, issues, discussions), so the storm grew with all
repository activity. The sweeper has the same failure (hourly), and merge-queue misread a missing base as "no
policy" (fail-closed) and went on listing PRs.

## Decision
- `GitHubClient.getBranchSha(branch)` throws `BaseBranchMissingError` (with `branch` and `status`) on 404 (no such
  ref) or 409 (empty repository). `branchExists` wraps it.
- **hygiene**: the trusted-config loader uses it. On `BaseBranchMissingError` hygiene logs one structured
  `{"level":"warn","msg":"hygiene.base-missing","branch":"main","status":404,"delivery":…,"kind":…,"pr":…}` line and
  returns `{evaluated: [], closed: [], intake: [], skipped: "base-missing"}`. That is a success, so there is no
  FunctionError and no retry. Nothing is labelled, checked or closed: without the trusted policy and roster there
  is nothing to judge against, and a PR can only target an existing base anyway.
- **sweeper**: `sweeper.base-missing` warn, result `{done: false, skipped: "base-missing"}`. The day's state stays
  at its phase, so the next hourly run starts over once `main` exists.
- **merge-queue**: only when `policy/paths.yaml` reads as missing, one extra call checks the base. If it is missing:
  `merge-queue.base-missing` warn and `{enqueued: [], skipped: {}, base_missing: true}`.
- **reconciler**: resolves no ref. Its re-sync invokes hygiene, which is covered above.
- **site-deployer**: resolves no ref. With no `site-current` release it already returns `no-release`.
- Level is `warn`, not `error`: the state is expected and harmless before launch. A metric filter on
  `$.msg = "*.base-missing"` can alert if it persists after `main` exists.

## Consequences
- Pre-`main` hygiene events show in logs as `hygiene.base-missing` instead of `hygiene.failed`, and the
  `hygiene-errors` alarm stays quiet.
- A deleted or renamed `main` after launch is quiet too, apart from these warn lines. The launch runbook should
  check for them.
