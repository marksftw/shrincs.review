# 0007 — HMAC format for `/internal/*` calls

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 §6.1 (headers `X-Shrincs-Timestamp`, `X-Shrincs-Delivery`, `X-Shrincs-Signature-256`); 03 §2.3 A ("HMAC over timestamp + delivery-id + body, 5-minute replay window")

## Context
The spec names the headers and the signed parts but not the byte layout or encoding.

## Options considered
1. Concatenate without separators (ambiguous: different splits give the same bytes).
2. `timestamp + "." + delivery + "." + body`, HMAC-SHA256, hex, prefixed `sha256=` (mirrors GitHub's `X-Hub-Signature-256` style).

## Decision
Option 2. Timestamp is Unix seconds as a decimal string; delivery IDs match `^[A-Za-z0-9-]{1,100}$` (so cannot
contain `.`); receivers use a constant-time compare, reject timestamps more than 300 s from their clock, and
deduplicate on delivery ID. Implemented by `infra/lambdas/webhook-ingest/core.ts` (`signInternal`) and the API's
internal-route middleware.

## Consequences
All internal callers (`webhook-ingest`, `hygiene`, `dispatcher`) share one signing helper.
