---
id: "COD-mpc-ff4-sign"
type: "code-location"
title: "Distributed signing (ff4 crate)"
summary: "Stateful and stateless signing under MPC: how the randomizer R is drawn (jointly at random or by the BIP PRF), the key material, and the per-path signing routines."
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
  - pin: "PIN-R0-impl-mpc"
    path: "ff4/src/sign.rs"
    lines: "1-211"
    symbol: "sign_sf; sign_sl; Key; R"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/ff4/src/sign.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Distributed signing (ff4 crate)

Stateful and stateless signing under MPC: how the randomizer R is drawn (jointly at random or by the BIP PRF), the key material, and the per-path signing routines.

The stateful routine returns R and the WOTS+C signature for the selected leaf.

Location: `ff4/src/sign.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `ff4/src/sign.rs` `eceaf396…`. The pin record lists no paths, so the blobs are not in the pins.
