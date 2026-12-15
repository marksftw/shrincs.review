---
id: COD-net-wallet-xmss
type: code-location
title: "Wallet XMSS leaves and paths"
summary: "Each height-nine XMSS tree has 512 WOTS-TW public keys as leaves. The signer appends a path to the WOTS-TW signature and returns the tree root."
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
    lines: "10-25"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L10-L25"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "28-86"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L28-L86"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-xmss
  - type: implements
    target: SPC-wots-tw
---

# Wallet XMSS leaves and paths

Each height-nine XMSS tree has 512 WOTS-TW public keys as leaves. The signer appends a path to the WOTS-TW signature and returns the tree root.

`xmss_root` and `xmss_sign` use the same leaf builder and Merkle helper. The root-only call discards the path. `xmss_pubkey_from_sig` splits the WOTS-TW portion from the path and reconstructs the root using one sibling per level. The keypair index determines sibling order at each step.
