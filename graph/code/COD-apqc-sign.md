---
id: "COD-apqc-sign"
type: "code-location"
title: "Composite signing (shrincs-rs)"
summary: "The composite signing entry points: sign with an optional state counter and context, choosing the stateful leaf or the stateless path, and a variant with a leaf-count limit."
authors: [3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-appliedpqc"
    path: "src/lib.rs"
    lines: "265-340"
    symbol: "Shrincs::sign; Shrincs::sign_with_limit"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/lib.rs#L265-L340"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Composite signing (shrincs-rs)

The composite signing entry points: sign with an optional state counter and context, choosing the stateful leaf or the stateless path, and a variant with a leaf-count limit.

Corresponds to `shrincs_sign` in the reference (COD-bip-impl-shrincs-sign).

Location: `src/lib.rs` lines 265-340 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/lib.rs` `edf3abec…`. The pin record lists no paths, so the blobs are not in the pins.
