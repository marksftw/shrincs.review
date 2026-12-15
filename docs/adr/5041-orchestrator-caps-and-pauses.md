# 5041 — Orchestrator caps, pauses and kill switches

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 REQ-801, REQ-812, REQ-816, §6.4, §7.4, §17 row 12; 03 §2.3 C; infra/modules/orchestrator (executor_caps)

## Context
The spec states the caps in more than one place, and the numbers differ:
- REQ-812 and 03 §2.3 C say ≤2 PRs; §17 row 12 says 5.
- REQ-803 and the HCL say $2.00 per pass; §17 says 1/2,300 of the monthly cap.

"Paused when ≥10 orchestrator PRs are open" reads as either the whole pass or only PR opening.

## Decision
- Per-run caps follow §17 row 12, the newest reconciliation, which the brief also names: 5 PRs, 50 `triage:`
  label changes, 20 reassignments and 100 mutating calls. They are partitioned across sub-passes in
  `policy/orchestrator.yaml`. Intake triage has 50 labels (at most 25 on Discussions) and 2 PRs. Queue balance, the
  task refiner and the graph gardener get 1 PR each, and the lease steward gets 20 reassignments.
- ≥10 open orchestrator PRs pause **PR opening** only (REQ-812 wording). The same applies when the REQ-816 approval
  rate is below 50% over at least 20 decided PRs in 14 days. Direct actions and the run report continue.
- The Task API pause stops the whole pass. The orchestrator treats `global`, `orchestrator` and `kind:orchestrator`
  pauses as its flag. The API currently accepts only `global | kind:<k> | task:<id>`, so `kind:orchestrator` works today.
- `triage:over-limit` is left off the orchestrator's allow-list. REQ-812 assigns it to deterministic hygiene code.
- Kill switch `ORCHESTRATOR_ENABLED` must be exactly `true`. `ORCHESTRATOR_DRY_RUN` is on unless exactly `false`.

## Consequences
`infra/modules/orchestrator` still carries `batched_prs = 2` and `per_pass_soft_ceiling_usd = 2.00`. The lead should
align them, or drop them in favour of `policy/orchestrator.yaml`.
