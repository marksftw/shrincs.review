---
id: "COD-apqc-fors-slh-dsa"
type: "code-location"
title: "FORS and SLH-DSA (shrincs-rs)"
summary: "FORS secret generation, node computation, signing and verification, the message digest split, and SLH-DSA signing and verification in both the context-wrapped and internal forms."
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
    path: "src/stateless.rs"
    lines: "126-321"
    symbol: "fors_*; digest_message; slh_dsa_sign; slh_dsa_verify; *_internal"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/stateless.rs#L126-L321"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-slh-dsa"
license: "MIT"
---

# FORS and SLH-DSA (shrincs-rs)

FORS secret generation, node computation, signing and verification, the message digest split, and SLH-DSA signing and verification in both the context-wrapped and internal forms.

Corresponds to the reference SLH-DSA functions (COD-bip-impl-slh-dsa).

Location: `src/stateless.rs` lines 126-321 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/stateless.rs` `52ca4bce…`. The pin record lists no paths, so the blobs are not in the pins.
