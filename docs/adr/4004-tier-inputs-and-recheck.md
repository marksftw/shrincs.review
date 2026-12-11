# 4004 — Tier inputs, contribution window and Recheck tier

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §2.3, REQ-211, REQ-213, REQ-522; 03 §2.3 A (Sign-in); policy/tiers.yaml

## Context
- The entry bar counts contributions "over the prior 60–365 days"; 03 shows a query `from: <now-60d>`.
- Recheck tier "re-queries GitHub GraphQL", but the user's GitHub token was discarded at sign-in (REQ-522).
- "Accepted outputs", "reversed verdict" and "matched reviews" need concrete sources.
- Badge holders and maintainers get "as T3" limits.

## Options considered
For the window: last 60 days; last 365 days; a configurable range. For recheck: start a new device flow;
query public data by login with the sign-in App's own zero-permission credential.

## Decision
- Window: the last `window_days[1]` (365) days, counted per calendar month; ≥5 contributions in ≥2 months and
  account age ≥90 days. Inputs are stored and shown (`tier_inputs`).
- Recheck: `GitHubClient.fetchUser(login)` with the App's own credential (no user token), at most once per identity
  per UTC day (`rate-limited` with seconds until the next UTC day). The numeric ID must still match.
- T2/T3 from project records: accepted outputs = non-reversed positive ledger entries of acceptance events; reversal
  = a `reversal` ledger entry in 30 days; matched reviews, match rate and independence violations from
  `review_history` (fed by `review.result` internal events from the outcome engine).
- Overrides: latest of `governance/tier-overrides.yaml` and admin `tier-override` control wins. **Superseded by ADR
  0019:** both are gone; `governance/exceptions.yaml` (with a required expiry) is the one source.
- Badge holders and maintainers rank as T3 for eligibility and use the `E` / `M` limit rows.
- Probation (T1): points < `points_below` or ≥3 refuted with <25% acceptance starts a 7-day pause of
  finding-producing kinds, lifted early by 4 matched reviews; it re-arms only after a new refutation.

## Consequences
Tier recomputes at sign-in, recheck, and every ledger post / review result.
