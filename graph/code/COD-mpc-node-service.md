---
id: "COD-mpc-node-service"
type: "code-location"
title: "Signing node service and agreement (node crate)"
summary: "The networked signer: each of four nodes agrees on the order of requests without a coordinator, journals the public key, counter and state tag and syncs the journal before producing a stateful signature, and stops on divergence."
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
    path: "node/src/service.rs"
    lines: "1-268"
    symbol: "Node; Node::run; Agreement"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/node/src/service.rs"
  - pin: "PIN-R0-impl-mpc"
    path: "node/src/agreement.rs"
    lines: "1-134"
    symbol: "Node; Node::run; Agreement"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/node/src/agreement.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-on-managing-state"
license: "MIT"
---

# Signing node service and agreement (node crate)

The networked signer: each of four nodes agrees on the order of requests without a coordinator, journals the public key, counter and state tag and syncs the journal before producing a stateful signature, and stops on divergence.

The journal write and sync (service lines 139-140) come before the signature is assembled (line 163), which is the store-then-sign order of On Managing State.

Location: `node/src/service.rs`, `node/src/agreement.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `node/src/service.rs` `b2e822d4…`, `node/src/agreement.rs` `4b1a1015…`. The pin record lists no paths, so the blobs are not in the pins.
