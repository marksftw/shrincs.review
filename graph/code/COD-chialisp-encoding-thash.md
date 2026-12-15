---
id: "COD-chialisp-encoding-thash"
type: "code-location"
title: "Encoding helpers and tweakable hash (chialisp-shrincs)"
summary: "Constants and helpers of the Chialisp verifier: unsigned big-endian integer conversion over CLVM's signed integers, byte access, the ADRS prefix and full address, and the tweakable hash over pk_seed, padding, address and data."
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
    lines: "1-20"
    symbol: "uint; be; byte-at; prefix; address; thash"
    permalink: "https://github.com/bramcohen/chialisp-shrincs/blob/285fd6f38ae30e5a55eb55da69b470e6db193ba8/verify.clsp#L1-L20"
links:
  - type: "part-of"
    target: "IMP-impl-chialisp"
  - type: "implements"
    target: "SPC-adrs"
  - type: "implements"
    target: "SPC-tweakable-hash"
license: "MIT"
---

# Encoding helpers and tweakable hash (chialisp-shrincs)

Constants and helpers of the Chialisp verifier: unsigned big-endian integer conversion over CLVM's signed integers, byte access, the ADRS prefix and full address, and the tweakable hash over pk_seed, padding, address and data.

A module comment explains that CLVM integers are signed and variable width while wire integers are unsigned big-endian, which is why every read goes through the uint helper.

Location: `verify.clsp` lines 1-20 of `bramcohen/chialisp-shrincs` at `285fd6f3` (PIN-R0-impl-chialisp; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from comments and definitions; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `verify.clsp` `64b6a522…`. The pin record lists no paths, so the blobs are not in the pins.
