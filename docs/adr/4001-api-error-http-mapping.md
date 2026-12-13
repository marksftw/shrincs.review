# 4001 — Task API error bodies and HTTP status codes

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §6.3, REQ-602; 03 §2.3 A (body limits)

## Context
01 §6.3 names the error categories but no transport codes, and has no category for "object not found" or
"body too large".

## Options considered
1. One status (400) for every error, category only in the body.
2. A fixed status per category, with "not found" and "too large" expressed as `invalid-input` plus a reason and a
   more specific status.
3. New categories `not-found` / `too-large`.

## Decision
Option 2. Body is always `{error, reason?, retry_after?}`. Mapping: `unauthenticated` 401, `not-eligible` 403,
`limit-reached` 403, `no-work` 404, `slot-taken` 409, `task-not-open` 409, `attention-required` 409,
`idempotency-conflict` 409, `invalid-input` 400 (404 with `reason: "not-found: …"`, 413 for bodies over
64 KiB public / 512 KiB `/internal/events`), `rate-limited` 429 with `Retry-After` header and `retry_after`
seconds, `paused` 503, `unavailable` 503. Duplicate internal deliveries answer `idempotency-conflict` 409.

## Consequences
Agents can branch on `error` alone; the category list stays exactly as specified.
