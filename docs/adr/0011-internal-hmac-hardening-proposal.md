# 0011 — Hardening the internal HMAC: per-caller keys and request binding

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 §6.1; 03 §2.3 A, §3.2 (dispatcher "None stored"), T-08; ADR 0007 (accepted signing string)

## Context
A session-2 security review found two weaknesses in the accepted ADR 0007 scheme, which signs
`timestamp.delivery.body` with one shared key:

1. **One key for every caller.** webhook-ingest, hygiene, reconciler, sweeper, the dispatcher, the orchestrator and
   the API host can all read the same secret. Code execution in any one of them can sign any `/internal/*` request,
   for example `ledger.post` or `review.result` events. The key carries no caller identity, so the API can't
   restrict callers to their own routes.
2. **No request binding.** Method, path and query aren't signed. A captured signed `GET` (empty body, not
   deduplicated) can be replayed within the 300-second window against any `GET` route and query. A captured `POST`
   signature can be sent to another `POST` route whose dedup doesn't share the same delivery ID.

The owner accepted ADR 0007 as written, so this session doesn't change the signing string.

## Mitigations already in place (session 2)
- Every `/internal/*` route verifies the signature. Mutating routes deduplicate delivery IDs. The orchestrator gets
  at most one credential per run ID and at most 60 runs per 24 h, so asking again can't reset the per-run cap.
- `/internal/*` is reachable only through CloudFront (the API host has no public ingress), and CloudFront doesn't
  cache it.

## Proposal (for the owner)
Version 2 of the signing string, sent with a header `X-Shrincs-Key-Id: <caller>`:
`v2\n<key-id>\n<METHOD>\n<path>?<canonical query>\n<timestamp>\n<delivery>\n<sha256(body) hex>`.
- One secret per caller (`internal-hmac/<caller>`), readable only by that caller's role and by the API host.
- The API keeps an allow-list of routes and event types per key ID. For example, hygiene may send `pr.*`, `intake.*`
  and `lease.*` events, and the orchestrator may only call `credential`, `orchestrator.run` and the reassign path.
- v1 stays accepted for one release, then is removed.

## Consequences
- Until v2 is adopted, a compromised internal caller can forge any internal event. This is recorded as a known gap
  in the session-2 hand-off.
- v2 needs one secret per caller (about $0.40/month each) and one more line in each caller's configuration.
