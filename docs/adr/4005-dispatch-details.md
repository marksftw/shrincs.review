# 4005 — Dispatcher details: random choice, review debt, attention, slots, receipts

Status: ACCEPTED (owner, 2026-12-10), with the owner decision below
Date: 2026-12-10
Spec references: REQ-216, REQ-303, REQ-532, REQ-543, REQ-546, REQ-551, REQ-591–593, REQ-733, 01 §3.4.2 (receipt_time), policy/dispatch.yaml

## Context
Several dispatch rules leave room: how "random choice among the top candidates" interacts with strict ordering,
how to count "open eligible review slots" and "active callers", what an "overdue active lease" is, how badge-reserved
slots work, and how `sha256(claim || evidence)` is framed.

## Decision
- Ordering classes: (1) finding-review on high/critical claims, (2) other review kinds, (2b) newcomer-track tasks for
  people with no fulfilled lease (REQ-545), (3) the rest. Inside a class: fewest active leases per slot, then higher
  priority, then no active/fulfilled lease from the caller's model family (family = vendor part of `model`). The
  pick is uniform among the first `random_top_candidates` of the **best class only**, so randomness never overrides
  class order.
- Review debt: debt = (findings linked under the caller's leases − 3) × 2 − fulfilled review leases. While debt > 0,
  finding-producing kinds are withheld unless open slots on review tasks eligible to the caller < distinct active
  lease holders (+1 for the caller). Badge holders are exempt.
- Attention: a blocking obligation is an own open PR with failing checks, or an active lease past its deadline that
  the sweeper has not yet closed; it blocks leasing once older than 24 h. Advisory queues never block.
- Slots: unique partial index on `(task, slot) WHERE state='active'`; a slot is free when no active or fulfilled lease
  holds it. High/critical finding-review and statement-check tasks reserve slot 1 for a badge holder.
  Reviewers are excluded from a task they ever held a lease on (prevents reroll via cannot-assess).
- Cooldown (REQ-216): the 3rd non-`submitted` review release in 24 h sets a 2 h Next-task cooldown. Hoarding penalty
  is evaluated over a rolling 7-day window.
- Receipt hash: `sha256(canonical_json({claim, targets, evidence}))`; any change resets `receipt_time`.
- Review leases pre-allocate the `REV-` ID (01 §3.7.1 "issued by the task API at assignment"); finding-producing
  leases pre-allocate one `FND-`.
- Isolated-runner job quota (01 §6.2 `/internal/quotas/consume`, REQ-585): 5 jobs per identity per UTC day
  (`JOB_QUOTA_PER_DAY`; corrected from 10 by the owner decision below), T1+ only, or any job whose `{pr, head_sha}` a maintainer approved.

## Consequences
All of these are local to `api/src/leases.ts` / `ops.ts` and can move into `policy/dispatch.yaml` later.

## Owner decision 2026-12-10
The isolated-runner job quota is **5** jobs per identity per UTC day, the value in 03 §2.3 B and Q-I4 (not 10). `JOB_QUOTA_PER_DAY` defaults to 5 in `api/src/server.ts` and `api/src/context.ts`; the platform test checks that the 6th job is refused.
