---
id: COD-net-wallet-hypertree
type: code-location
title: "Wallet hypertree layer traversal"
summary: "Five XMSS layers connect the FORS public key to the stateless root. Each layer passes its root to the next as the message."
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
    lines: "10-22"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L10-L22"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "89-121"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L89-L121"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "256-279"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L256-L279"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-hypertree
  - type: implements
    target: SPC-xmss
---

# Wallet hypertree layer traversal

Five XMSS layers connect the FORS public key to the stateless root. Each layer passes its root to the next as the message.

`hypertree_sign` iterates over the configured layers. `hypertree_verify` iterates over XMSS-sized chunks after the outer verifier has checked the total size. Both select the next leaf from the low nine bits of the current tree index and shift the index by nine bits. The final comparison with `sl_root` is at line 120.
