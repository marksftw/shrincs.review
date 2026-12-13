---
id: "COD-mpc-shrincs-api"
type: "code-location"
title: "SHRINCS-MPC plaintext API (shrincs crate)"
summary: "Entry points of the plaintext shrincs crate, described as byte-compatible with the BIP reference: key generation from a seed and structure, composite signing, and verification returning a result or a boolean."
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
    path: "shrincs/src/lib.rs"
    lines: "1-102"
    symbol: "shrincs_keygen; shrincs_sign; shrincs_verify; verify"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/shrincs/src/lib.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-shrincs-composite"
  - type: "implements"
    target: "SPC-shrincs-keys"
license: "MIT"
---

# SHRINCS-MPC plaintext API (shrincs crate)

Entry points of the plaintext shrincs crate, described as byte-compatible with the BIP reference: key generation from a seed and structure, composite signing, and verification returning a result or a boolean.

The MPC crate (`ff4`) and the node service build on these functions.

Location: `shrincs/src/lib.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `shrincs/src/lib.rs` `c91ea4eb…`. The pin record lists no paths, so the blobs are not in the pins.
