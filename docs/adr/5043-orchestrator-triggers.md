# 5043 — Orchestrator triggers, debounce and run IDs

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 REQ-801, §17 row 12; 03 §2.3 C (Trigger); ADR 4002 (`/internal/orchestrator/credential`)

## Context
The HCL skeleton has a separate `orchestrator-trigger` function. The brief puts the debounced SQS pass in the
orchestrator Lambda. The spec does not say whether a debounced event is delayed or dropped.

## Decision
- One Lambda handles both triggers: `{"pass":"scheduled"}` from EventBridge Scheduler, and SQS batches, whose bodies
  are never read.
- A debounced event is dropped, and the next hourly pass covers it within 60 minutes.
- Admission is one conditional ledger transaction:
  - create `pass#<run>`;
  - daily total ≤ 48;
  - for event passes, also daily events ≤ 24 and last event ≤ now − 30 min.
- Run IDs: `sched-YYYYMMDDTHH` and `event-YYYYMMDDTHHMM`. They match both the credential route
  (`^[A-Za-z0-9-]{1,64}$`) and the `orchestrator/<run>/<n>` branch rule. A retried invocation of the same hour is a
  duplicate and is skipped.

## Consequences
The `orchestrator-trigger` function and its DynamoDB state table in `infra/modules/orchestrator` become unnecessary.
The SQS event source mapping should target the orchestrator function, with `reserved_concurrency = 1` kept.
