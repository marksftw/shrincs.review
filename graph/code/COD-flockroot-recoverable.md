---
id: "COD-flockroot-recoverable"
type: "code-location"
title: "Recoverable key opening and tweak derivation (flockroot)"
summary: "Derives and recovers the public opening that links an internal EC key, the PQ tree root and the parity-adjusted tweak in the witness, with scalar helpers for both output-key parities."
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
    path: "src/recoverable.rs"
    lines: "1-169"
    symbol: "derive_public_opening"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/recoverable.rs#L1-L169"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
license: "MIT"
---

# Recoverable key opening and tweak derivation (flockroot)

Derives and recovers the public opening that links an internal EC key, the PQ tree root and the parity-adjusted tweak in the witness, with scalar helpers for both output-key parities.

This is the elliptic-curve side of the construction, checked natively rather than in the proof.

Location: `src/recoverable.rs` lines 1-169 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/recoverable.rs` `2b83e04e…`. The pin record lists no paths, so the blobs are not in the pins.
