---
id: "COD-mpc-ff4-sha256-circuit"
type: "code-location"
title: "SHA-256 Boolean circuit (ff4 crate)"
summary: "A Boolean circuit for the SHA-256 compression function (rotations, choice, majority, additions) evaluated under MPC, so hash calls on secret-shared inputs can be computed jointly."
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
    path: "ff4/src/circuit/sha256.rs"
    lines: "1-141"
    symbol: "build_circuit"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/ff4/src/circuit/sha256.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-hash-and-prf-functions"
license: "MIT"
---

# SHA-256 Boolean circuit (ff4 crate)

A Boolean circuit for the SHA-256 compression function (rotations, choice, majority, additions) evaluated under MPC, so hash calls on secret-shared inputs can be computed jointly.

The adder used for 32-bit additions is a parameter of the circuit builder.

Location: `ff4/src/circuit/sha256.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `ff4/src/circuit/sha256.rs` `a9fa1827…`. The pin record lists no paths, so the blobs are not in the pins.
