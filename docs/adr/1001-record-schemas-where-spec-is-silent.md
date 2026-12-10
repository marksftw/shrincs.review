# 1001 — Record schemas where the spec is silent

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §3, §3.4.2, §3.7.1, §3.10, §3.11, §4.3, §11.2, REQ-311, REQ-413, REQ-907, REQ-1101; 02 §7.1

## Context
01 lists fields for findings, reviews, tasks, leads, graveyard entries, proofs and pins, but gives no exact
front-matter schema for coverage notes, withdrawals, adapters and vector sets, and is inconsistent on a few points
(question states are called "derived" in §4.3 but listed as fields elsewhere; REQ-413 gives a decision schema that
is narrower than the §11.2 common part).

## Options considered
1. Strict: every record carries the full §11.2 common part; unknown fields are errors.
2. Lenient where the spec is silent, strict where it is explicit (chosen).

## Decision
- Coverage note `COV-<lease>`: lease written as `COV-LSE-000001` or `COV-000001`; required `id, task, lease, targets, authors, created`; common fields optional.
- Withdrawal: `id` (the FND- ID, equal to its directory), `reason_code` (kebab-case), `authors`, `created`; optional `note`.
- Decision: REQ-413 fields required (`id, subject, kind, outcome, reason, authors, created`, optional `review_round_new, dual_role_disclosure`); §11.2 common fields optional. Added optional `verified_severity` (required when an adjudication accepts) and `duplicate_of` (required when the outcome is `duplicate`). Outcomes: `accepted, refuted, duplicate, reopened, redacted, upheld, rejected, rescoped, credit-adjusted`.
- Question: `answer_state`/`triage_state` are tolerated but optional (they are derived per §4.3).
- Vector set: `origin` (`project` | `external-pinned:<PIN>`), `format`, `generator`, `count`. Adapter: `implementation` (IMP-), `commit`, `build_recipe`, `operations[]`, `baseline_license` (because `license` is fixed to MIT).
- Proof: `system, statement_ref, model_scope, origin, assumptions[]` required; `kernel_type_hash` optional; `build_status`/`statement_match` rejected as derived.
- Task and lead `pins[]` may omit `path` (they cite work, not text); nodes in §11.2's "pins required" list need `path`.
- `co_finder_shares` are fractions keyed by numeric ID that sum to 1.
- Unknown top-level fields are flags (`schema.unknown-field`), not errors, so parallel content work does not break CI; nested objects (agent, links, pins) are closed.
- Derived fields rejected as errors: `status` everywhere; `receipt_time, discussion, verified_severity, state` on findings; `counted, matched_final, after_public_review` on reviews; `state` on tasks.

## Consequences
Schemas can be tightened later by a platform PR once content settles; rule codes stay stable.
