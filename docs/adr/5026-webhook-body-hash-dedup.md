# 5026 — webhook-ingest: body-hash dedup, per-route completion, write-once audit

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 D "Webhook flow" steps 1–3, 2a; 01 REQ-741
Supersedes the failure handling in ADR 5024 (marker deletion).

## Context
An independent review found four problems in ADR 5024:
- Deleting `audit/<delivery>` after a partial fan-out made the failure permanent. The routes that had succeeded
  (e.g. `api`) were re-sent on every redelivery and answered 409 `duplicate-delivery`, which the client treated as an
  error.
- GitHub's `X-Hub-Signature-256` covers only the body and carries no timestamp. A captured body could be replayed with
  a fresh `X-GitHub-Delivery` and pass a GUID-only dedup.
- The raw audit copy was deletable.
- The bot label-loop filter matched logins, not `sender.id`.

## Decision
- Dedup key = sha256(raw body). State lives in the audit bucket under `dedup/<hash>/`:
  - `lock` holds `{at}` and expires after `DEDUP_LOCK_TTL_SECONDS` (default 120 s, more than the function timeout). A
    live lock answers 409 `in-progress`, so GitHub records a failed delivery and the reconciler redelivers later. An
    expired lock (Lambda timeout) is taken over.
  - `route/<route>` is written after each route succeeds. A redelivery skips routes that already completed.
  - `done` is written last. A body with `done` is a duplicate whatever its GUID.
- `audit/<delivery>` is the write-once raw payload (`If-None-Match: *`). webhook-ingest never deletes it.
- `TaskApiClient.call`: a 409 `duplicate-delivery` counts as success whenever the caller supplied the delivery ID.
- Label-loop filter: `BOT_SENDER_IDS` (comma-separated numeric bot-user IDs of `shrincs-review-bot[bot]` and
  `shrincs-review-orchestrator[bot]`). When set, only `sender.id` is matched. When unset, the filter falls back to the
  logins.

## Consequences
- IAM for webhook-ingest on the audit bucket:
  - `s3:PutObject` on `audit/*`;
  - `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` on `dedup/*`;
  - `s3:ListBucket` on the bucket, conditioned on `s3:prefix` `dedup/*`, so that a missing marker reads as 404, not 403.
- Lifecycle: the `dedup/` retention bounds the replay window. After expiry, a captured body would be processed again
  (downstream dedup still applies). Keep it at least as long as `audit/`.
- Consumers still must tolerate a repeated event from a route that ran but whose marker write failed.
