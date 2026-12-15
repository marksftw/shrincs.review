# 5035 — Reconciler: redelivery checkpoint and lease-unverified re-sync

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 D step 2a, item 3 (`broker-reconciler` never returns a JWT), T-09; 01 REQ-564, REQ-732

## Context
The spec asks for failed deliveries to be redelivered, and for PRs opened while the Task API was down to be linked
"when the API is back". It does not define the window, what "failed" means, how to avoid repeated redelivery, or
how the reconciler finds those PRs. Its broker runs only the App-JWT hook-delivery endpoints.

## Decision
- Failed = a delivery `guid` with no 2xx attempt among the deliveries listed inside the lookback window (24 h,
  newest-first pages until the window ends, at most 10 pages). Each such guid is redelivered **once**
  (`POST /app/hook/deliveries/{id}/attempts` on its newest attempt), oldest first, at most 50 per run. The guid is
  recorded in a JSON checkpoint in S3 (`reconciler/checkpoint.json`) only after the POST succeeds. The checkpoint
  is saved even when the run fails part-way, and entries are pruned a day after they leave the window.
  webhook-ingest deduplicates on the guid, so a redelivery that had in fact arrived is harmless.
- Re-sync: if a signed `/internal/leases/verify` probe gets any JSON reply, the reconciler lists open PRs labelled
  `hygiene:lease-unverified` (`GET /issues?labels=`, through `broker-reconciler`) and invokes `hygiene` with a
  synthetic `pull_request.edited` event (≤ 20 per run). Hygiene re-reads the PR, verifies the lease, removes
  the label and posts the intake/link event, so the linking logic stays in one place. merge-queue holds those PRs
  until then (ADR 5034).

## Consequences
- `broker-reconciler` needs one extra read operation (`issues:read` / `GET /repos/{o}/{r}/issues`) besides the
  hook-delivery endpoints. The reconciler role needs `lambda:InvokeFunction` on `hygiene`, S3 Get/Put on the
  checkpoint key, and the internal HMAC secret (HCL changes for the infra package).
