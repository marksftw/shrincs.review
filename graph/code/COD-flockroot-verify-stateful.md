---
id: "COD-flockroot-verify-stateful"
type: "code-location"
title: "Stateful SHRINCS verification (flockroot)"
summary: "Parses a stateful signature (randomizer, leaf index, grinding counter, chain values, authentication path) and recomputes sf_root through the message digest, the grind hash, the WOTS+C chains and the FXMSS path."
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
    lines: "143-250"
    symbol: "verify_stateful"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/shrincs.rs#L143-L250"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-wots-c"
license: "MIT"
---

# Stateful SHRINCS verification (flockroot)

Parses a stateful signature (randomizer, leaf index, grinding counter, chain values, authentication path) and recomputes sf_root through the message digest, the grind hash, the WOTS+C chains and the FXMSS path.

Native verification used to build and check the Flock traces; the parameters are the experimental binary WOTS+C set. The parsed layout is R, a fixed 8-byte leaf index, the 2-byte counter, the chain values and the path, with no indicator byte, so it differs from the R0 stateful encoding, whose index width varies with depth.

Location: `src/shrincs.rs` lines 143-250 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/shrincs.rs` `08661ffe…`. The pin record lists no paths, so the blobs are not in the pins.
