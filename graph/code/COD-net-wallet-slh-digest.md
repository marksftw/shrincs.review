---
id: COD-net-wallet-slh-digest
type: code-location
title: "Wallet stateless digest fields"
summary: "The shared digest_message helper returns a 17-byte FORS input, a 36-bit tree index and a 9-bit leaf index."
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
    lines: "10-21"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L10-L21"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "201-218"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L201-L218"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "242-245"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L242-L245"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "269-279"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L269-L279"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-slh-dsa
  - type: implements
    target: SPC-message-digests
---

# Wallet stateless digest fields

The shared digest_message helper returns a 17-byte FORS input, a 36-bit tree index and a 9-bit leaf index.

The byte ranges below are zero-based offsets into the output of `h_msg_sl`. The width of the tree index comes from four transitions between five height-nine XMSS layers.

| Bytes | Use |
| --- | --- |
| 0–16 | Copy into the FORS buffer |
| 17–21 | Read big-endian and retain the low 36 bits |
| 22–23 | Read big-endian and reduce modulo 512 |

Both callers use the same split at lines 242 and 269.
