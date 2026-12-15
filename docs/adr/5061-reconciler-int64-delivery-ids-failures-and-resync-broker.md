# 5061 — Reconciler: int64 delivery IDs, per-redelivery failures, re-sync through broker-reconciler

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 D step 2a and item 3 (`broker-reconciler` never returns a token or JWT); 01 REQ-564,
REQ-732, REQ-762; T-09. Amends ADR 5023 (broker contract) and ADR 5035 (reconciler).

## Context
On the first staging deploy, every reconciler run (every 15 min) logged `broker.ok action=list-deliveries`, then
`broker.failed BrokerRequestError: "ids must be positive integers"`, and failed with `FunctionError ... Unhandled`.
Both `-errors` alarms stayed in ALARM. Every run also logged `reconciler.resync-disabled` because
`RESYNC_BROKER_FUNCTION_NAME` was not set in the HCL.

Root cause of the error. The broker refuses a redelivery ID only when it is not a number, not positive, or not a
*safe* integer. The ID comes straight from GitHub's `GET /app/hook/deliveries` (`id`: integer, int64 in GitHub's
OpenAPI). It goes broker → JSON → reconciler → JSON → broker, and nothing on that path changes a number. With a
realistic payload and an ID around 1e10–1e11, the real adapter path works (tested). The only GitHub-supplied value
that fails the check is an integer above 2^53. `JSON.parse` silently rounds it to the nearest double, which is
never a safe integer. So staging's delivery IDs are larger than 2^53. Even without the check, the rounded ID
would have named a different delivery.

A second fault: the reconciler's per-delivery redelivery threw out of the run. One bad ID failed the whole run.

## Decision
- **Delivery IDs are decimal strings end to end.** `GitHubClient.listHookDeliveries` parses the body with a JSON
  reviver that keeps each `id` as its source text (`context.source`, Node 22 / V8 ≥ 11.4; a safe integer falls back
  to `String(n)`, and anything else throws). The broker's `list-deliveries` returns `id: string`. `redeliver`
  accepts decimal strings in the int64 range (`^[1-9][0-9]{0,18}$`, ≤ 2^63−1) and, for compatibility, safe-integer
  numbers. It echoes `id` as a string. The reconciler port and checkpoint use strings. The redelivery URL is built
  from the exact digits.
- **Failures are counted, not unhandled.** For each failed delivery:
  - GitHub refuses for good (404/410/422: unknown or too old): warn `reconciler.redeliver-refused`, count
    `redeliver_refused`, and checkpoint the guid so it is not asked again.
  - Any other refusal (rate limit, 5xx): error `reconciler.redeliver-failed`, count `redeliver_failed`, no
    checkpoint (retried next run), and continue with the other deliveries.
  - A broker invoke failure (FunctionError, contract or config bug): the same error line, then stop redelivering
    for this run.
  - A failed listing: error `reconciler.list-failed`. A failed re-sync: error `reconciler.resync-failed`.

  The run always saves the checkpoint and does the re-sync. If anything failed, it then throws one
  `ReconcilerRunError` with the counts, so `<prefix>-reconciler-errors` keeps meaning "redelivery or re-sync is
  not working". A permanently refused old delivery no longer keeps it in ALARM.
- **No async retries for the reconciler.** `aws_lambda_function_event_invoke_config.reconciler` sets
  `maximum_retry_attempts = 0`. The next scheduled run is the retry, and the checkpoint makes it idempotent.
- **Re-sync goes through `broker-reconciler`, as ADR 5035 said.** The new reconciler-mode action
  `list-lease-unverified {page?, per_page?}` → `{issues: [{number, pull_request}]}` lists open issues labelled
  `hygiene:lease-unverified`. The label is fixed in the broker, not chosen by the caller. The broker mints an
  internal installation token with the fixed scope `{issues: read, pull_requests: read}`, cached 50 min, checked
  with `withinScope`, and never returned. `RESYNC_BROKER_FUNCTION_NAME` and the reconciler's own GitHub client
  are removed. Pointing it at another caller's broker would need a second resource-policy principal and more
  scope than read. A new broker deployment would be a new role and Lambda for one read call. Both are worse for
  least privilege (ADR 5023: one broker per caller, fixed scope).
- `lambda-env.test.ts` now fails if any Lambda declares an optional `*_FUNCTION_NAME` that the HCL does not set.
  It also pins the reconciler to `broker-reconciler`.

## Consequences
- The broker's response shape changed (`id` is a string). Deploy the reconciler and broker zips together. An old
  reconciler sending numbers still works against the new broker.
- `broker-reconciler` can now mint a read-only installation token internally. Its role can already sign App JWTs
  with the bot key, so its capability does not grow, and the token never leaves the function.
- No new IAM. The bot App already has issues and pull-requests permissions.
