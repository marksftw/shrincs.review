---
id: COD-net-wallet-slh-framing
type: code-location
title: "Wallet SLH-DSA message and signature layout"
summary: "Both SLH-DSA entry points prepend a zero byte, the context length and the context to the message parts. The signature contains the randomizer, FORS signature and hypertree signature in that order."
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
    lines: "15-22"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L15-L22"
  - pin: PIN-R1-net-wallet
    path: crates/shrincs/src/stateless.rs
    blob: "54200a8982b0dfc4144072e2091a06c1ded0d79d"
    lines: "223-280"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/stateless.rs#L223-L280"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-slh-dsa
  - type: implements
    target: SPC-contexts
---

# Wallet SLH-DSA message and signature layout

Both SLH-DSA entry points prepend a zero byte, the context length and the context to the message parts. The signature contains the randomizer, FORS signature and hypertree signature in that order.

`slh_dsa_sign` (223–246) defaults the optional randomness input to the public seed. It writes the randomizer first and passes the FORS public key to the hypertree signer. `slh_dsa_verify` (249–280) checks the full signature length and context length before splitting those fields. It reconstructs the FORS public key for the final hypertree comparison.
