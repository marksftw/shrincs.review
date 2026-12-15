---
id: "COD-apqc-wots-tw"
type: "code-location"
title: "Shared WOTS machinery and WOTS-TW (shrincs-rs)"
summary: "Chain iteration and generic key generation, signing and verification parameterised by a WOTS variant trait, plus the WOTS-TW variant with its checksum encoding and wrapper functions."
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
    lines: "24-236"
    symbol: "chain; WotsVariant; pubkey_gen; sign; pubkey_from_sig; WotsTw; wots_tw_*"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/wots.rs#L24-L236"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-wots-chains"
  - type: "implements"
    target: "SPC-wots-tw"
license: "MIT"
---

# Shared WOTS machinery and WOTS-TW (shrincs-rs)

Chain iteration and generic key generation, signing and verification parameterised by a WOTS variant trait, plus the WOTS-TW variant with its checksum encoding and wrapper functions.

The module separates what the two WOTS schemes share from the one place they differ, how a digest becomes chain indexes.

Location: `src/wots.rs` lines 24-236 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/wots.rs` `b292df63…`. The pin record lists no paths, so the blobs are not in the pins.
