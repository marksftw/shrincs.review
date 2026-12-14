---
id: "IMP-impl-appliedpqc"
type: "implementation"
title: "AppliedPQC shrincs-rs"
summary: "Rust family-A implementation with full API and component functions; same vector fingerprints as R0. Tier-1 differential target."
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
  - pin: "PIN-R0-impl-appliedpqc"
    path: "."
    permalink: "https://github.com/AppliedPQC/shrincs-rs/tree/e4b37e8c7536ae54f616f55d7e5f73970ad18918/"
links:
  - type: "cites"
    target: "PIN-R0-impl-appliedpqc"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window f6ec72b"
license: "MIT"
---

# AppliedPQC shrincs-rs

Rust family-A implementation with full API and component functions; same vector fingerprints as R0. Tier-1 differential target.

- Repository: `AppliedPQC/shrincs-rs` at `e4b37e8c7536ae54f616f55d7e5f73970ad18918`
- Family: A; review tier: Tier-1; BIP window: f6ec72b
- Upstream license: `CC0-1.0` (see `baseline/R0/PIN-R0-impl-appliedpqc.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
