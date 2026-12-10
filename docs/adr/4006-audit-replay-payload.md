# 4006 — Audit entries carry a replay payload for REQ-614 rebuilds

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: REQ-611, REQ-612, REQ-614; 03 §2.3 A (Data export); checker/src/snapshot.ts (`SnapshotAuditEntry`)

## Context
REQ-614 requires the database to be rebuildable from the repo plus the audit export. The REQ-611 field list
(seq, time, actor, op, object, prior/new state, reason, request ID, prev hash) is not enough to recreate a lease
(slot, deadlines, reserved IDs) or a ledger entry.

## Options considered
1. Separate state-dump segments in the export.
2. A `data` object on each audit entry, covered by the hash chain.

## Decision
Option 2. Each entry adds `data` (public fields only; keys such as tokens, device codes, addresses and emails are
stripped before hashing). Hash = SHA-256 of the canonical JSON of all fields except `hash`; genesis `prev_hash` is
64 zeros. The table has triggers that abort UPDATE/DELETE (append-only); the ledger likewise.
`rebuildFromAudit(entries)` verifies the chain, imports task definitions from the repo, copies the entries verbatim
and replays `lease.*`, `id.reserve`, `ledger.post`, `person.tier|profile|cooldown`, `task.flag` and
`task.synthesize` (jitter time). Heartbeats are checkpointed at most every 15 min (`lease.checkpoint`), so a rebuilt
active lease has its last checkpointed `expires_at`. Live auth tokens are not rebuilt.

The API export writes `api-manifest.json` plus content-addressed segments `api/<kind>-<sha256>.json` (audit in
1000-entry segments, ledger, leases, tasks, people, intake, status). `ApiSnapshot.audit` entries include `data`
as an extra field (structurally compatible with `SnapshotAuditEntry`).

## Consequences
The audit log is larger, but one public artifact is enough to audit and to rebuild.
