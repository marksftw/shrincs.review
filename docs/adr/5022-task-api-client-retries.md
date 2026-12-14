# 5022 — Task API client: which internal calls are retried

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 §6.1, §6.2; ADR 0007, 4002

## Context
`/internal/*` mutating routes deduplicate on `X-Shrincs-Delivery` and answer a second use with
409 `duplicate-delivery`. A retry after a lost response would therefore look like an error.

## Decision
Signing uses only `signInternalNow` from `checker/src/internal-hmac.ts`. A retry re-sends the identical signed request
(same timestamp and delivery, well inside the 300 s window). A 409 `duplicate-delivery` on a retry is reported as
`{duplicate: true}` (the earlier attempt was applied). Retried: `POST /internal/events` (callers pass the upstream
delivery, e.g. `X-GitHub-Delivery`, or `<delivery>-hyg` for hygiene), `POST /internal/quotas/consume` (delivery
`quota-<job_id>`; on duplicate the client asks again under a fresh delivery and the server replays the stored
decision by `job_id`), and the signed reads. Not retried: `POST /internal/orchestrator/credential`.
Timeout 8 s per attempt, 2 retries.

## Consequences
Callers get at-most-once effects with at-least-once delivery, without a client-side store.
