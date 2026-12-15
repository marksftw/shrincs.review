---
id: "COD-apqc-fxmss"
type: "code-location"
title: "FXMSS node, signing and verification (shrincs-rs)"
summary: "The FXMSS tree functions: a guarded shift helper, the index range check, the shape-dependent leaf test, recursive node computation, signing with an authentication path, and the verification walk."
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
    path: "src/fxmss.rs"
    lines: "20-145"
    symbol: "shr; index_fits; is_leaf; fxmss_node; fxmss_sign; fxmss_pubkey_from_sig"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/fxmss.rs#L20-L145"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-fxmss"
license: "MIT"
---

# FXMSS node, signing and verification (shrincs-rs)

The FXMSS tree functions: a guarded shift helper, the index range check, the shape-dependent leaf test, recursive node computation, signing with an authentication path, and the verification walk.

The module's tests (from line 175) include a case for child indexes beyond 64 bits.

Location: `src/fxmss.rs` lines 20-145 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/fxmss.rs` `bd45666e…`. The pin record lists no paths, so the blobs are not in the pins.
