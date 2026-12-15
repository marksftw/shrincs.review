---
id: "IMP-impl-mpc"
type: "implementation"
title: "SHRINCS-MPC"
summary: "Rust family-A crate with an MPC wrapper at an older BIP window (0329bb2). Tier-2."
authors: [6456095]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-mpc"
    path: "."
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/tree/431a01456b2376fb9bb0082ba7da2b19af1822e0/"
links:
  - type: "cites"
    target: "PIN-R0-impl-mpc"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window 0329bb2"
license: "MIT"
---

# SHRINCS-MPC

Rust family-A crate with an MPC wrapper at an older BIP window (0329bb2). Tier-2.

- Repository: `pGerhart/SHRINCS-MPC` at `431a01456b2376fb9bb0082ba7da2b19af1822e0`
- Family: A; review tier: Tier-2; BIP window: 0329bb2
- Upstream license: `MIT` (see `baseline/R0/PIN-R0-impl-mpc.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
