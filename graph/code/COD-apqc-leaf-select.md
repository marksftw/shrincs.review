---
id: "COD-apqc-leaf-select"
type: "code-location"
title: "Stateful leaf selection (shrincs-rs)"
summary: "Maps a structure and state counter to the next WOTS+C leaf position, or none when no leaf remains."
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
    lines: "151-170"
    symbol: "leaf_select"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/fxmss.rs#L151-L170"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-leaf-select"
license: "MIT"
---

# Stateful leaf selection (shrincs-rs)

Maps a structure and state counter to the next WOTS+C leaf position, or none when no leaf remains.

Corresponds to `shrincs_sf_leaf_select` in the reference (COD-bip-impl-sf-leaf-select).

Location: `src/fxmss.rs` lines 151-170 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/fxmss.rs` `bd45666e…`. The pin record lists no paths, so the blobs are not in the pins.
