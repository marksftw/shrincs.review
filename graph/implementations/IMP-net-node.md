---
id: "IMP-net-node"
type: "implementation"
title: "SHRINCSNET node: bitcoin-dev (as deployed)"
summary: "The Bitcoin Core v32.1 fork that runs the SHRINCSNET signet: P2MR consensus and policy, its own C++ SHRINCS verifier (spec f6ec72b) and P-521 verifier, and the Tripwire. It verifies only and never signs. First party, lane as-deployed, Tier-1."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.cpp"
    blob: "74d6838f409dd5d9856c448f94de7663683cc78b"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp"
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.h"
    blob: "16941605aee7d1070b8108bc58901f2144aadc83"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.h"
links:
  - type: "cites"
    target: "PIN-R1-net-node"
    note: "the pin of this implementation; lane as-deployed"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window f6ec72bce4835a4b881a759c464c34c1aeb6d7a8; shrincs_verify only"
license: "MIT"
---

# SHRINCSNET node: bitcoin-dev (as deployed)

The Bitcoin Core v32.1 fork that runs the SHRINCSNET signet: P2MR consensus and policy, its own C++ SHRINCS verifier
(spec f6ec72b) and P-521 verifier, and the Tripwire. It verifies only and never signs. First party, lane as-deployed,
Tier-1.

- Repository: `shrincsnet/bitcoin-dev` at `d8b78453361927175ce9c3c4465bd9294659f26a` (branch per
  `baseline/R1/PIN-R1-net-node.md`)
- Lane: as-deployed (what the SHRINCSNET signet runs). Family A; review tier Tier-1; first party (protocol 2.3, A8 and
  A9 apply).
- Spec commit targeted: `f6ec72bce4835a4b881a759c464c34c1aeb6d7a8`, stated in `src/crypto/shrincs.h`. The
  functional-test framework carries upstream `impl/shrincs.py` from the same commit byte for byte (`GRV-000004`). That
  is 77 commits before `PIN-R1-bip`.
- SHRINCS role: verification in consensus (`shrincs::Verify`, dispatching on the indicator byte, see `GRV-000007`).
  Keys and signing live in the wallets.
- Upstream license: `MIT`. Constant-time claim: none (`constant_time_claim: false`).

Nothing from this implementation is copied into this repository.
