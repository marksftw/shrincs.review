# 5090 — The bot keeps `merge_group` and gains Merge queues: Read

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 D (App 1 permissions and event list), §2.3 E; 01 REQ-751, §5.9 (`shrincs-gate` on every
`merge_group` commit); ADR 5034, 5052

## Context
GitHub refused the bot manifest: "Default events are not supported by permissions: merge_group". GitHub only lets an
App subscribe to `merge_group` if it holds the **Merge queues** repository permission. 03 §2.3 D lists the event but
not the permission. The operator registered the bot without the event.

Who uses the event:
- `webhook-ingest` routes `merge_group` to `hygiene` and `jobs`, and routes `merge_group.destroyed` to `merge-queue`
  (`infra/lambdas/webhook-ingest/core.ts`).
- `hygiene` posts `shrincs-gate` on `merge_group.checks_requested` for the group's head SHA
  (`infra/lambdas/hygiene/handler.ts`). Ruleset M requires `shrincs-gate` from the bot, so the merge queue waits
  for this run on each group commit. Without the event no run is posted. Every group then times out after
  `check_response_timeout_minutes` and is removed, so **nothing can merge through the queue**.

## Options considered
1. Drop `merge_group` and post `shrincs-gate` on group commits some other way. A `push` to `gh-readonly-queue/**`
   would need a webhook for every queue branch, and the spec says `merge_group`. Rejected.
2. Keep the event and add `merge_queues: read`, the least privilege that allows the subscription. Chosen.

## Decision
- `.github/apps/shrincs-review-bot.json` adds `"merge_queues": "read"` and keeps `merge_group`. The manifest key
  is UNVERIFIED: it follows the REST permission name, and the registration screen confirms it.
- `scripts/test/workflows.test.ts` holds a map from each webhook event to the permissions that allow it. It fails
  when any App's `default_events` has an event that none of its permissions cover, or an event missing from the
  map. This is the check that would have caught the rejected manifest.
- The live App is changed by hand (`.github/apps/README.md`, "Adding Merge queues to an already registered
  bot"). The installation owner must then accept the new permission.

## Consequences
- The App's installation tokens can read merge-queue data. They gain no write power.
- `broker-merge` requests `contents:write, pull_requests:write` only (`infra/modules/github-app-broker`).
  Whether GraphQL `enqueuePullRequest` also needs Merge queues (read or write) is UNVERIFIED (ADR 5034). If the
  first leased test PR's enqueue fails with "Resource not accessible by integration", the fix is to give the App
  `merge_queues: write`, add `merge_queues = "write"` to the `merge` broker's permissions, and accept the new
  permission again. That would be a separate PR in `infra/modules/github-app-broker`.
