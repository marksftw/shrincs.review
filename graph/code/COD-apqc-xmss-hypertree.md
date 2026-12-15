---
id: "COD-apqc-xmss-hypertree"
type: "code-location"
title: "XMSS and hypertree (shrincs-rs)"
summary: "The stateless XMSS functions (node, signing, verification) and the hypertree built from them."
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
    lines: "14-122"
    symbol: "xmss_node; xmss_sign; xmss_pubkey_from_sig; hypertree_sign; hypertree_verify"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/stateless.rs#L14-L122"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-xmss"
  - type: "implements"
    target: "SPC-hypertree"
license: "MIT"
---

# XMSS and hypertree (shrincs-rs)

The stateless XMSS functions (node, signing, verification) and the hypertree built from them.

Corresponds to the FIPS 205 algorithms the specification restates for the stateless path.

Location: `src/stateless.rs` lines 14-122 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/stateless.rs` `52ca4bce…`. The pin record lists no paths, so the blobs are not in the pins.
