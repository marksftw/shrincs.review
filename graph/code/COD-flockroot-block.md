---
id: "COD-flockroot-block"
type: "code-location"
title: "Witness-v2 key spend, Flockroot sighash and block validation (flockroot)"
summary: "Version-2 witness program, 96-byte key-spend payload, a sighash that commits to the explicit tweak, BIP-340 signing, the block-proof carrier encoding, and a focused validator that checks a whole block against its proof."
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
    path: "src/block.rs"
    lines: "1-227"
    symbol: "validate_flockroot_block"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/block.rs#L1-L227"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
license: "MIT"
---

# Witness-v2 key spend, Flockroot sighash and block validation (flockroot)

Version-2 witness program, 96-byte key-spend payload, a sighash that commits to the explicit tweak, BIP-340 signing, the block-proof carrier encoding, and a focused validator that checks a whole block against its proof.

Validation rejects more than 2^22 SHA-256 compressions per block, a prototype ceiling.

Location: `src/block.rs` lines 1-227 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/block.rs` `e52aeaf3…`. The pin record lists no paths, so the blobs are not in the pins.
