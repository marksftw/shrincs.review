# 5042 — Reader/planner schemas and orchestrator PR contents

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 REQ-572, REQ-575, REQ-578, REQ-811, REQ-814, REQ-817, §8.3, §8.4; 03 §2.3 C; T-20, A-01

## Context
REQ-578 fixes the principle (reader output = enums, verified IDs, integer line ranges; quotes are inserted by
templates). It does not fix the schema, which files an orchestrator PR writes, or the inverse of a reassignment.

## Decision
- Reader item: `{id, category, area, flags[], related[], lines[[s,e]]}`.
  - `category` and `flags` are fixed enums.
  - `area` must be a known `SPC-<slug>` slug.
  - `id` must be in the batch, and `related` must contain known IDs other than the item's own.
  - Lines are integers within the item's line count, with at most 3 ranges.
  - An unknown key or any other value drops the item. A reply that is not one JSON object drops the response.
- The reader sees only well-formed envelopes whose boundary is not in the text and whose `object_id` matches.
- Planner input is built only from validated reader items, labels that match `ns:slug`, and numeric Task API
  stats. It never contains envelope content (tested).
- Planner actions: `label` and `propose`. `reassign` comes only from deterministic lease-steward code. Comment,
  review, approve, revoke, close, merge and state, severity or points changes are dropped with named reasons.
- The executor always takes label targets from the Task API item, never from the model.
- PR contents come from templates only:
  - Branch: `orchestrator/<run>/<n>`. Title: `orchestrator <run>: <proposal> <ids>`.
  - One structured record with IDs, enums and integers, `status: quarantined`, written under `tasks/proposals/`,
    `leads/proposals/`, `graph/proposals/` or `findings/FND-*/notes/`.
  - The body holds attributed quotes from the validated line ranges (at most 8 lines). Each quote is in a fence
    longer than any backtick run in it, with invisible and control characters shown as escapes.
  - Platform paths are refused as a second check.
- Inverse (REQ-814): label add ↔ remove. A reassignment's inverse is recorded as a maintainer re-link, because the
  API has no undo route. A PR's inverse is closing it.

## Consequences
The checker's `validate` does not know the `*/proposals/` and `notes/` files yet. They exist only on unmerged,
approval-gated PRs until maintainers decide how proposals become TASK, LEAD or graph edits.
