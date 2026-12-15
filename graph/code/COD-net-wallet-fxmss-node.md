---
id: "COD-net-wallet-fxmss-node"
type: "code-location"
title: "Wallet: FXMSS subtree construction"
summary: "fxmss_node computes both the root used at key generation and the sibling subtrees needed for authentication paths. Shape determines where recursion stops."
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
    lines: "16-56"
    symbol: "fxmss_node"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/fxmss.rs#L16-L56"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "515-523"
    symbol: "fxmss_node"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L515-L523"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/fxmss.rs"
    blob: "70de6a3649260fe929f92c6db19471be0de6dc6c"
    lines: "87-99"
    symbol: "fxmss_node"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/fxmss.rs#L87-L99"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-fxmss-shapes"
---

# Wallet: FXMSS subtree construction

The same routine receives the full root position from `keygen_with_limit`
and a series of sibling positions from `fxmss_sign`. It measures depth
from the fixed root height, not from the height of the requested subtree.

At the configured depth it asks WOTS+C for the leaf public key. In the
unbalanced shape, index 1 also ends recursion above that depth, leaving
only the left branch to descend. At an internal position it computes
both children one height lower and hashes them left first using the
parent's FXMSS tree address.

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
