# 0008 — Supermajority ratios compared at two decimals

Status: ACCEPTED (owner, 2026-12-10), with the owner decision below
Date: 2026-12-10
Spec references: 01 §5.11 step 4 (`R / total_counted ≥ 0.67`, `D / total ≥ 0.67`, `S / total ≥ 0.75`)

## Context
Read literally, 2 of 3 refutations (0.666…) fails `≥ 0.67`, so a 3-reviewer split could never reach a
two-thirds refutation. The spec's 0.67 reads as a rounded two-thirds.

## Options considered
1. Literal comparison (2/3 fails).
2. Change the policy value to an exact fraction.
3. Round the observed ratio to two decimals before comparing with the policy value.

## Decision
Option 3 (`meetsRatio` in `checker/src/derive.ts`). The policy file keeps the spec's numbers.

## Consequences
2/3 meets 0.67; 3/5 (0.60) does not; 3/4 meets 0.75. The rule version stays `quorum-1` because no released
outcome has been computed yet.

## Owner decision 2026-12-10
This ADR holds: the observed ratio is rounded to two decimals, so 2/3 meets 0.67. ADR 1002 item 6 is corrected to match.
