---
id: "COD-apqc-keygen"
type: "code-location"
title: "Key structure and generation (shrincs-rs)"
summary: "The FXMSS structure type (unbalanced and balanced constructors, byte encoding, depth and budget) and key generation, including a variant that caps the number of leaves built."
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
    lines: "109-167"
    symbol: "Structure"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/lib.rs#L109-L167"
  - pin: "PIN-R0-impl-appliedpqc"
    path: "src/lib.rs"
    lines: "193-234"
    symbol: "Shrincs::keygen; Shrincs::keygen_with_limit"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/lib.rs#L193-L234"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-shrincs-keys"
  - type: "implements"
    target: "SPC-fxmss-shapes"
license: "MIT"
---

# Key structure and generation (shrincs-rs)

The FXMSS structure type (unbalanced and balanced constructors, byte encoding, depth and budget) and key generation, including a variant that caps the number of leaves built.

`Structure::balanced` rejects depths the format does not allow; key generation takes a seed and a structure and returns the secret and public keys.

Location: `src/lib.rs` lines 109-167; `src/lib.rs` lines 193-234 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/lib.rs` `edf3abec…`. The pin record lists no paths, so the blobs are not in the pins.
