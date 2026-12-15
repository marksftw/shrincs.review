# 4002 — Signing string for internal HMAC calls

Status: ACCEPTED (owner, 2026-12-10), with the owner decision below
Date: 2026-12-10
Spec references: 01 §6.1, §6.2 (internal routes); 03 §2.3 A ("HMAC over timestamp + delivery-id + body, 5-minute replay window"), §2.3 D

## Context
03 says the HMAC covers "timestamp + delivery-id + body" but not how the parts are joined. Plain concatenation is
ambiguous (a digit moved from the timestamp into the delivery ID gives the same string).

## Options considered
1. Plain concatenation.
2. `timestamp + "." + delivery + "." + body`, with the timestamp restricted to digits and the delivery ID to
   `[A-Za-z0-9-]{1,100}` (as amended below; originally `[A-Za-z0-9._:-]{1,128}`).
3. A canonical JSON envelope.

## Decision
Option 2. Headers: `X-Shrincs-Timestamp` (Unix seconds), `X-Shrincs-Delivery`, `X-Shrincs-Signature-256:
sha256=<hex>` where hex = HMAC-SHA256(`INTERNAL_HMAC_KEY`, `ts.delivery.body`). For `GET` routes the body is the empty
string. Verification uses a constant-time compare before any other work, rejects `|now − ts| > 300 s`, and
deduplicates delivery IDs for mutating routes (`deliveries` table, kept 24 h). `GET /internal/leases/verify` and
`GET /api/v1/leases?include_grace=1` are signed but not deduplicated (reads).

An additional internal route `POST /internal/orchestrator/credential {run_id}` issues the per-run orchestrator
credential (01 §6.1 "issued per run, expires with the run"); it is HMAC-authenticated the same way.

## Consequences
`webhook-ingest`, `hygiene` and `dispatcher` share one signing helper. The dot cannot occur in the timestamp or
delivery parts, so the string is unambiguous.

## Owner decision 2026-12-10
Amended to follow ADR 0007: delivery IDs match `^[A-Za-z0-9-]{1,100}$` (no dots, at most 100 characters), not `[A-Za-z0-9._:-]{1,128}`. The API and all callers share `checker/src/internal-hmac.ts`.
