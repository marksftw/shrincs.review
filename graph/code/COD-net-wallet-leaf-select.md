---
id: "COD-net-wallet-leaf-select"
type: "code-location"
title: "Wallet: Counter to FXMSS position"
summary: "Structure::leaf_position maps a supplied counter to an index and height. The signer handles an absent counter outside this function."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "73-86"
    symbol: "FXMSS_HEIGHT; FXMSS_INDEX_BITS"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L73-L86"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "223-261"
    symbol: "leaf_position; signature_size"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L223-L261"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "560-595"
    symbol: "sign_with_limit"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L560-L595"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-leaf-select"
---

# Wallet: Counter to FXMSS position

For balanced depth `d`, the counter is the index at height `255 - d`.
Depth 64 admits every `u64` counter. For an unbalanced tree, counters below
`d` visit right children at index 1, starting at height 254 and descending
one level per counter. Counter `d` visits index 0 at height `255 - d`,
so the last two positions share a height.

Depth zero short-circuits both rules in this wallet. Like an exhausted
counter, it yields no position. `signature_size` and `sign_with_limit`
both route a missing position to the stateless case. R1 instead excludes
depth zero before leaf selection (SPC-leaf-select).

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
