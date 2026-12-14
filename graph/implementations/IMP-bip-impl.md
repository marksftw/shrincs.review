---
id: "IMP-bip-impl"
type: "implementation"
title: "Reference implementation impl/shrincs.py"
summary: "The upstream Python implementation that SHRINCS.md calls normative. Naive, not constant-time; Tier-1 cross-test target."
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
  - pin: "PIN-R0-bip-impl"
    path: "impl/shrincs.py"
    blob: "2f5dc84e68deebd63dfca5cc67be5ac59e134b45"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py"
links:
  - type: "cites"
    target: "PIN-R0-bip-impl"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window 5a6878a03bb9e7be713b310f3d7ca31d8a05ec14"
license: "MIT"
---

# Reference implementation impl/shrincs.py

The upstream Python implementation that SHRINCS.md calls normative. Naive, not constant-time; Tier-1 cross-test target.

- Repository: `SHRINCS/shrincs-bip` at `5a6878a03bb9e7be713b310f3d7ca31d8a05ec14`
- Family: A; review tier: Tier-1; BIP window: 5a6878a03bb9e7be713b310f3d7ca31d8a05ec14
- Upstream license: `CC0-1.0 OR MIT` (see `baseline/R0/PIN-R0-bip-impl.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
