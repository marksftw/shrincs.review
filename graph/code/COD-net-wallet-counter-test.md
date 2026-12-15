---
id: COD-net-wallet-counter-test
type: code-location
title: "Wallet counter boundary test"
summary: "The depth-64 balanced tree test distinguishes the last usable counter from the state after it has been consumed."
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
    path: src/shrincs/state.rs
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "27-52"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L27-L52"
  - pin: PIN-R1-net-wallet
    path: src/shrincs/state.rs
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "403-415"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L403-L415"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-on-managing-state
  - type: implements
    target: SPC-leaf-select
---

# Wallet counter boundary test

The depth-64 balanced tree test distinguishes the last usable counter from the state after it has been consumed.

`counter_overflow_exhausts` checks `KeyState` directly. The successor of the penultimate value is `Next(u64::MAX)`. The test separately checks that `usable_counter` returns that maximum value and that consuming it leaves the key exhausted.

The two methods have different roles. `usable_counter` asks whether the current counter has a leaf. `after` uses checked addition before asking whether a successor has a leaf. This test exercises those transitions without opening a store or generating signatures.
