---
id: "COD-mpc-ff4-shares-party"
type: "code-location"
title: "Secret shares and party runtime (ff4 crate)"
summary: "Replicated secret shares of 16-byte values, bitsliced across lanes, with helpers to select, gather and broadcast lanes, and the per-party runtime that evaluates circuits with the other three parties."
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
    path: "ff4/src/shares.rs"
    lines: "1-186"
    symbol: "Shares; Wide; Party"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/ff4/src/shares.rs"
  - pin: "PIN-R0-impl-mpc"
    path: "ff4/src/party.rs"
    lines: "1-509"
    symbol: "Shares; Wide; Party"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/ff4/src/party.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
license: "MIT"
---

# Secret shares and party runtime (ff4 crate)

Replicated secret shares of 16-byte values, bitsliced across lanes, with helpers to select, gather and broadcast lanes, and the per-party runtime that evaluates circuits with the other three parties.

MPC infrastructure; it implements no SHRINCS section directly.

Location: `ff4/src/shares.rs`, `ff4/src/party.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `ff4/src/shares.rs` `b5f85be2…`, `ff4/src/party.rs` `a4361941…`. The pin record lists no paths, so the blobs are not in the pins.
