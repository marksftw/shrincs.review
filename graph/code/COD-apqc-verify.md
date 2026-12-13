---
id: "COD-apqc-verify"
type: "code-location"
title: "Composite verification (shrincs-rs)"
summary: "The composite verification method; the crate-level `verify` at lines 428-430 is a thin wrapper around it for the SHA-256 suite."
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
    lines: "346-396"
    symbol: "Shrincs::verify"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/lib.rs#L346-L396"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Composite verification (shrincs-rs)

The composite verification method; the crate-level `verify` at lines 428-430 is a thin wrapper around it for the SHA-256 suite.

Corresponds to `shrincs_verify` in the reference (COD-bip-impl-shrincs-verify).

Location: `src/lib.rs` lines 346-396 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/lib.rs` `edf3abec…`. The pin record lists no paths, so the blobs are not in the pins.
