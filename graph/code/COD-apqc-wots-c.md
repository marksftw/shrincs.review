---
id: "COD-apqc-wots-c"
type: "code-location"
title: "WOTS+C variant (shrincs-rs)"
summary: "The WOTS+C variant: counter grinding to a constant digit sum, the digest map used by signer and verifier, and the WOTS+C key generation, signing and verification wrappers."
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
    path: "src/wots.rs"
    lines: "241-356"
    symbol: "WotsC; wots_c_grind; wots_c_map_digest; wots_c_*"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/wots.rs#L241-L356"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-wots-c"
license: "MIT"
---

# WOTS+C variant (shrincs-rs)

The WOTS+C variant: counter grinding to a constant digit sum, the digest map used by signer and verifier, and the WOTS+C key generation, signing and verification wrappers.

Corresponds to the reference WOTS+C functions (COD-bip-impl-wots-c).

Location: `src/wots.rs` lines 241-356 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/wots.rs` `b292df63…`. The pin record lists no paths, so the blobs are not in the pins.
