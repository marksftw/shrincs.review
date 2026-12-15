---
id: "COD-flockroot-hashes"
type: "code-location"
title: "Tweakable hashes, grind hash and stateful digest over a shared midstate (flockroot)"
summary: "SHA-256 helpers: a pk_seed midstate shared by F, H, T_sf and H_grind, the stateful message digest H_msg_sf, and a raw compression function used when the same hashes are expressed as Flock trace compressions."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-flockroot"
    path: "src/shrincs.rs"
    lines: "503-590"
    symbol: "shared_midstate"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/shrincs.rs#L503-L590"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
  - type: "implements"
    target: "SPC-tweakable-hash"
  - type: "implements"
    target: "SPC-h-grind"
  - type: "implements"
    target: "SPC-message-digests"
license: "MIT"
---

# Tweakable hashes, grind hash and stateful digest over a shared midstate (flockroot)

SHA-256 helpers: a pk_seed midstate shared by F, H, T_sf and H_grind, the stateful message digest H_msg_sf, and a raw compression function used when the same hashes are expressed as Flock trace compressions.

The raw compression entry point lets the prover count and wire each SHA-256 compression.

Location: `src/shrincs.rs` lines 503-590 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/shrincs.rs` `08661ffe…`. The pin record lists no paths, so the blobs are not in the pins.
