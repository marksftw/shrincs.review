---
id: "COD-rue-driver-hash"
type: "code-location"
title: "Addresses, tweakable hashes and PRFs (rue-shrincs)"
summary: "The driver's addresses, primitive functions and tweakable hashes, organised after the reference's sections of the same names."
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
    path: "driver/src/hash.rs"
    lines: "1-261"
    symbol: "addresses; tweakable hashes; PRFs"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/hash.rs#L1-L261"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-adrs"
  - type: "implements"
    target: "SPC-tweakable-hash"
  - type: "implements"
    target: "SPC-hash-and-prf-functions"
license: "MIT"
---

# Addresses, tweakable hashes and PRFs (rue-shrincs)

The driver's addresses, primitive functions and tweakable hashes, organised after the reference's sections of the same names.

Location: `driver/src/hash.rs` lines 1-261 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `driver/src/hash.rs` `bd06f45a…`. The pin record lists no paths, so the blobs are not in the pins.
