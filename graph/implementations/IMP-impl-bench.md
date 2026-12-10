---
id: "IMP-impl-bench"
type: "implementation"
title: "shrincs-bench"
summary: "Verify-only family-A benchmark port at BIP window ad93be7. No license; run only in isolated CI. Tier-2."
authors: [6456095]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-bench"
    path: "."
    permalink: "https://github.com/jonasnick/shrincs-bench/tree/13dd66d11acad092b0bf2dae64c511eb5570bd67/"
links:
  - type: "cites"
    target: "PIN-R0-impl-bench"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window ad93be7"
license: "MIT"
---

# shrincs-bench

Verify-only family-A benchmark port at BIP window ad93be7. No license; run only in isolated CI. Tier-2.

- Repository: `jonasnick/shrincs-bench` at `13dd66d11acad092b0bf2dae64c511eb5570bd67`
- Family: A; review tier: Tier-2; BIP window: ad93be7
- Upstream license: `none` (see `baseline/R0/PIN-R0-impl-bench.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
