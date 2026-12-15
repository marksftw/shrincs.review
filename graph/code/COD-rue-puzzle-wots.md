---
id: "COD-rue-puzzle-wots"
type: "code-location"
title: "Rue verifier: encoding and WOTS (rue-shrincs)"
summary: "Constants and helpers of the Rue port of the Chialisp verifier: unsigned big-endian conversion, the WOTS checksum, chain completion and WOTS key recovery, with the seed and constant address prefix concatenated once to save CLVM cost."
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
  - pin: "PIN-R0-impl-rue"
    path: "puzzles/shrincs.rue"
    lines: "1-85"
    symbol: "uint; be; checksum; chain; wots; wots_key"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/puzzles/shrincs.rue#L1-L85"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-tweakable-hash"
  - type: "implements"
    target: "SPC-wots-chains"
  - type: "implements"
    target: "SPC-wots-c"
license: "MIT"
---

# Rue verifier: encoding and WOTS (rue-shrincs)

Constants and helpers of the Rue port of the Chialisp verifier: unsigned big-endian conversion, the WOTS checksum, chain completion and WOTS key recovery, with the seed and constant address prefix concatenated once to save CLVM cost.

The module comment pins the verifier to BIP revision a5891ec5 and describes it as a port of chialisp-shrincs.

Location: `puzzles/shrincs.rue` lines 1-85 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `puzzles/shrincs.rue` `0127dee5…`. The pin record lists no paths, so the blobs are not in the pins.
