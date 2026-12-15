---
id: "COD-mpc-ff4-keygen"
type: "code-location"
title: "Distributed key generation (ff4 crate)"
summary: "Key generation among four parties under the Fantastic Four MPC protocol (Dalskov, Escudero and Keller, USENIX Security 2021): PRF and chain steps on every lane in secret-shared form, a hash check, then the chain tips are opened."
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
    path: "ff4/src/keygen.rs"
    lines: "1-31"
    symbol: "dkg_party; PartyKeys; sha256_plan"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/ff4/src/keygen.rs"
  - pin: "PIN-R0-impl-mpc"
    path: "ff4/src/lib.rs"
    lines: "1-28"
    symbol: "dkg_party; PartyKeys; sha256_plan"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/ff4/src/lib.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-shrincs-keys"
license: "MIT"
---

# Distributed key generation (ff4 crate)

Key generation among four parties under the Fantastic Four MPC protocol (Dalskov, Escudero and Keller, USENIX Security 2021): PRF and chain steps on every lane in secret-shared form, a hash check, then the chain tips are opened.

Only the public chain tips are revealed; the secret seed stays shared.

Location: `ff4/src/keygen.rs`, `ff4/src/lib.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `ff4/src/keygen.rs` `9254829f…`, `ff4/src/lib.rs` `05928753…`. The pin record lists no paths, so the blobs are not in the pins.
