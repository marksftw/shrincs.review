# 5040 — Orchestrator budget ledger: units, bounds, windows

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 REQ-803, §17 rows 12 and 21; 03 §2.3 C (model ensemble, spend cap), §7.2 A-10

## Context
The brief asks for a HARD guard: reserve each model call's worst case against the per-run ceiling, a rolling daily
allowance and the monthly cap; settle the actual afterwards; concurrent or retried runs must not overspend. The spec
does not say how to bound input tokens, what "rolling daily" means, or what happens to an unsettled reservation.

## Options considered
1. Rolling 24 h window (sum of hourly buckets) vs. UTC-day bucket.
2. Tokenizer-based input estimate vs. a byte bound.
3. Separate counters updated one by one vs. one multi-item conditional transaction.

## Decision
- Money is integer µUSD. Prices are USD per million tokens, which is the same as µUSD per token, and every product is rounded up.
- Max input tokens = UTF-8 bytes of system + user text + 512 overhead. A token covers at least one byte, so this
  never under-counts. The worst case uses the dearest input-side price (input, cache read or cache write).
- The daily allowance is a **UTC-day** bucket. It can be enforced with one conditional ADD, which a sliding window
  can't. Reservations count in the month and day in which they were made. Settlement adjusts those same buckets,
  even after a rollover.
- One `TransactWriteItems` creates the reservation item (condition: absent) and ADDs the amount to the run, day and
  month counters. Each ADD has the condition `attribute_not_exists(f) OR f <= limit − amount`. Settlement moves the
  item from `reserved` to `settled` and ADDs the difference without a limit: real spend is always recorded.
- An unsettled reservation (crash or provider error) stays at its worst case.
- A per-invocation nonce tells a lost-response retry, which is accepted, apart from another invocation reusing the
  call ID, which is refused.
- The per-run ceiling defaults to monthly/2,300 = $0.434782, per §17 row 12 and the brief. REQ-803's "$2.00 per pass"
  is superseded. Each sub-pass may commit only its `spend_share` of the ceiling (policy/orchestrator.yaml), so intake
  can't starve the task refiner or the graph gardener.
- Placeholder prices (UNVERIFIED): $5 / $25 per million input/output tokens for `bedrock:us.anthropic.claude-opus-5-5`.
  A model with no price is refused.

## Consequences
The ledger over-counts: byte bounds and unsettled worst cases both err high. With the placeholder prices, one reader
call fits about 20 KB of enveloped text, and the rest is deferred to the next pass and counted in the report. If the
real prices are higher than the configured ones, the ledger under-counts real spend. AWS Budgets and provider caps
stay the backstop.
