---
id: "COD-mpc-shrincs-wots-c"
type: "code-location"
title: "WOTS+C and chain addressing (shrincs crate)"
summary: "WOTS+C at the stateful leaves (key compression, the grinding hash and counter search, chain iteration, key generation) and the chain abstraction giving each chain its PRF and step addresses and turning chain tips into leaf public keys."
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
    path: "shrincs/src/wots_c.rs"
    lines: "1-107"
    symbol: "t_sf; h_grind; grind; chain_iter; wots_c_pubkey_gen; Chain; keygen_chains; top_pks_from_tips"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/shrincs/src/wots_c.rs"
  - pin: "PIN-R0-impl-mpc"
    path: "shrincs/src/chains.rs"
    lines: "1-47"
    symbol: "t_sf; h_grind; grind; chain_iter; wots_c_pubkey_gen; Chain; keygen_chains; top_pks_from_tips"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/shrincs/src/chains.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-wots-c"
  - type: "implements"
    target: "SPC-wots-chains"
  - type: "implements"
    target: "SPC-h-grind"
license: "MIT"
---

# WOTS+C and chain addressing (shrincs crate)

WOTS+C at the stateful leaves (key compression, the grinding hash and counter search, chain iteration, key generation) and the chain abstraction giving each chain its PRF and step addresses and turning chain tips into leaf public keys.

Separating chains this way lets the MPC layer compute many chains in parallel lanes.

Location: `shrincs/src/wots_c.rs`, `shrincs/src/chains.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `shrincs/src/wots_c.rs` `b316e119…`, `shrincs/src/chains.rs` `e0183e36…`. The pin record lists no paths, so the blobs are not in the pins.
