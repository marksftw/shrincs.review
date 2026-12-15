---
id: "COD-chialisp-entry"
type: "code-location"
title: "Verifier entry point (chialisp-shrincs)"
summary: "The top-level program over three atoms (public key, 32-byte message hash, signature): checks sizes, splits the key, dispatches on the first signature byte (255 for stateless) and succeeds with an empty value or raises."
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
  - pin: "PIN-R0-impl-chialisp"
    path: "verify.clsp"
    lines: "115-127"
    symbol: "mod body"
    permalink: "https://github.com/bramcohen/chialisp-shrincs/blob/285fd6f38ae30e5a55eb55da69b470e6db193ba8/verify.clsp#L115-L127"
links:
  - type: "part-of"
    target: "IMP-impl-chialisp"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Verifier entry point (chialisp-shrincs)

The top-level program over three atoms (public key, 32-byte message hash, signature): checks sizes, splits the key, dispatches on the first signature byte (255 for stateless) and succeeds with an empty value or raises.

The entry takes a 32-byte message hash rather than an arbitrary message, which reflects how Chia puzzles receive the data to be signed.

Location: `verify.clsp` lines 115-127 of `bramcohen/chialisp-shrincs` at `285fd6f3` (PIN-R0-impl-chialisp; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from comments and definitions; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `verify.clsp` `64b6a522…`. The pin record lists no paths, so the blobs are not in the pins.
