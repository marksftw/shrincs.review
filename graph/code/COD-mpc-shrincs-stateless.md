---
id: "COD-mpc-shrincs-stateless"
type: "code-location"
title: "Stateless path (shrincs crate)"
summary: "The stateless path: WOTS-TW keys and their addresses, XMSS levels, the stateless root from the top layer, FORS trees, the H_msg_sl digest split, the context-wrapped message, and a signing plan."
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
    path: "shrincs/src/stateless.rs"
    lines: "1-363"
    symbol: "TwKey; xmss_levels; sl_root; Fors; slh_digest; sl_message; SlPlan"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/shrincs/src/stateless.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-hypertree"
license: "MIT"
---

# Stateless path (shrincs crate)

The stateless path: WOTS-TW keys and their addresses, XMSS levels, the stateless root from the top layer, FORS trees, the H_msg_sl digest split, the context-wrapped message, and a signing plan.

Its module comment notes that key generation needs only the top hypertree layer.

Location: `shrincs/src/stateless.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `shrincs/src/stateless.rs` `31c8ca1a…`. The pin record lists no paths, so the blobs are not in the pins.
