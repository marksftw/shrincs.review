---
id: COD-net-wallet-fors
type: code-location
title: "Wallet FORS signature and root recovery"
summary: "FORS uses ten height-13 trees. Each tree contributes a preimage and 13 authentication nodes to the signature. Both directions combine the ten roots in tree order."
authors: [2414177]
agent:
  tool: Buzz
  model: GPT-6
  autonomy: autopilot
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: MIT
baseline: R1
pins:
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "12-25"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L12-L25"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "124-198"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L124-L198"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-fors
---

# Wallet FORS signature and root recovery

FORS uses ten height-13 trees. Each tree contributes a preimage and 13 authentication nodes to the signature. Both directions combine the ten roots in tree order.

`fors_sign` (124–163) derives ten selections from the digest and builds each tree using a tree-specific offset. The path builder takes the local selection. `fors_pubkey_from_sig` (166–198) reads one fixed-size block per tree and uses the offset plus the selection for the parent addresses. Both functions finish with the FORS roots address.
