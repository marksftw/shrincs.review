---
id: "COD-net-wallet-fxmss-path"
type: "code-location"
title: "Wallet: FXMSS path emission and root recovery"
summary: "The signer emits sibling nodes from the leaf upward. Recovery uses the same level order and the index bits to reconstruct a candidate root without a shape argument."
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
    path: "crates/shrincs/src/fxmss.rs"
    blob: "70de6a3649260fe929f92c6db19471be0de6dc6c"
    lines: "11-14"
    symbol: "shr"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/fxmss.rs#L11-L14"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/fxmss.rs"
    blob: "70de6a3649260fe929f92c6db19471be0de6dc6c"
    lines: "58-101"
    symbol: "fxmss_sign"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/fxmss.rs#L58-L101"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/fxmss.rs"
    blob: "70de6a3649260fe929f92c6db19471be0de6dc6c"
    lines: "103-129"
    symbol: "fxmss_pubkey_from_sig"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/fxmss.rs#L103-L129"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "659-673"
    symbol: "fxmss_pubkey_from_sig"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L659-L673"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-fxmss"
---

# Wallet: FXMSS path emission and root recovery

`fxmss_sign` first asks WOTS+C to append its signature. For each level it
shifts the leaf index to the current ancestor and flips the low bit to
locate its sibling. `fxmss_node` computes that sibling using the tree
shape and depth. Both path routines use `shr`, which returns zero for
shifts at or beyond the index width.

`fxmss_pubkey_from_sig` separates the WOTS+C portion and recovers the
starting node. Each following node goes on the right for an even ancestor
index and on the left for an odd one. The parent address advances one
height each time. The caller in `lib.rs` checks index and payload size
before recovery and compares the result with the stored root afterward.

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
