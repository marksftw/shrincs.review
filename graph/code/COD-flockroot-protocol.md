---
id: "COD-flockroot-protocol"
type: "code-location"
title: "Block statement, Flock block proof and Taproot-style PQ path (flockroot)"
summary: "Defines what a block proof attests: per input, a SHRINCS key and signature hashed into a PQ leaf, a private Taproot-style path to a tree root, and the tweak that maps the internal key to the output key; proves and verifies blocks."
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
    path: "src/protocol.rs"
    lines: "1-554"
    symbol: "prove_block"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/protocol.rs#L1-L554"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
license: "MIT"
---

# Block statement, Flock block proof and Taproot-style PQ path (flockroot)

Defines what a block proof attests: per input, a SHRINCS key and signature hashed into a PQ leaf, a private Taproot-style path to a tree root, and the tweak that maps the internal key to the output key; proves and verifies blocks.

The SHRINCS key, signature and path are proved, not placed in the witness; the proof is not zero-knowledge.

Location: `src/protocol.rs` lines 1-554 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/protocol.rs` `3104ba3b…`. The pin record lists no paths, so the blobs are not in the pins.
