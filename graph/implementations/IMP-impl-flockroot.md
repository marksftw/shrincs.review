---
id: "IMP-impl-flockroot"
type: "implementation"
title: "flockroot"
summary: "Implementation believed to be family A, with no declared BIP window. Tier-2."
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
  - pin: "PIN-R0-impl-flockroot"
    path: "."
    permalink: "https://github.com/starius/flockroot/tree/246f2559e7447f2471f5b0cddfb625232b7ce00d/"
links:
  - type: "cites"
    target: "PIN-R0-impl-flockroot"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window unpinned"
license: "MIT"
---

# flockroot

Implementation believed to be family A, with no declared BIP window. Tier-2.

- Repository: `starius/flockroot` at `246f2559e7447f2471f5b0cddfb625232b7ce00d`
- Family: A; review tier: Tier-2; BIP window: unpinned
- Upstream license: `MIT AND (MIT OR Apache-2.0)` (see `baseline/R0/PIN-R0-impl-flockroot.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
