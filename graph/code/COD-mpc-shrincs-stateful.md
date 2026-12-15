---
id: "COD-mpc-shrincs-stateful"
type: "code-location"
title: "Stateful path (shrincs crate)"
summary: "The stateful path: the FXMSS structure with leaf selection by counter, the tree with root and authentication paths, the public-key layout, H_msg_sf, the stateful randomizer input, the bound message, stateful signature encoding and stateful verification."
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
    path: "shrincs/src/stateful.rs"
    lines: "1-213"
    symbol: "Structure; Fxmss; shrincs_pubkey; h_msg_sf; prf_msg_sf_input; bound_message; shrincs_sf_signature; shrincs_verify_sf"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/shrincs/src/stateful.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-leaf-select"
  - type: "implements"
    target: "SPC-message-digests"
license: "MIT"
---

# Stateful path (shrincs crate)

The stateful path: the FXMSS structure with leaf selection by counter, the tree with root and authentication paths, the public-key layout, H_msg_sf, the stateful randomizer input, the bound message, stateful signature encoding and stateful verification.

The node service uses `Fxmss::new` and the tree's authentication paths when it assembles stateful signatures.

Location: `shrincs/src/stateful.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `shrincs/src/stateful.rs` `2d9a6c89…`. The pin record lists no paths, so the blobs are not in the pins.
