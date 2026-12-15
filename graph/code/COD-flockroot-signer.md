---
id: "COD-flockroot-signer"
type: "code-location"
title: "Balanced stateful key generation and cached batch signer (flockroot)"
summary: "Generates balanced FXMSS stateful keys from 48-byte seeds, caches the tree levels, and signs batches of independent keys: PRF, PRF_msg_sf, WOTS+C chains and grinding, rejecting duplicate leaves within one call."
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
    path: "src/signer.rs"
    lines: "1-358"
    symbol: "CachedStatefulSigner"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/signer.rs#L1-L358"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-wots-c"
  - type: "implements"
    target: "SPC-prfs"
license: "MIT"
---

# Balanced stateful key generation and cached batch signer (flockroot)

Generates balanced FXMSS stateful keys from 48-byte seeds, caches the tree levels, and signs batches of independent keys: PRF, PRF_msg_sf, WOTS+C chains and grinding, rejecting duplicate leaves within one call.

The repository calls this benchmark infrastructure, not a state manager: reservations are not persisted across calls or crashes.

Location: `src/signer.rs` lines 1-358 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/signer.rs` `27d6e04c…`. The pin record lists no paths, so the blobs are not in the pins.
