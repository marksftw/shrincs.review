---
id: "COD-net-wallet-structure"
type: "code-location"
title: "Wallet: FXMSS structure and work estimates"
summary: "The wallet decodes shape and depth separately from counting leaves. At depth zero the root costs one leaf to build but supplies no stateful signature."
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
    symbol: "FXMSS_HEIGHT; BXMSS_MAX_DEPTH; FXMSS_INDEX_BITS"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L73-L86"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "127-221"
    symbol: "Shape; Structure; capacity; leaf_count"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L127-L221"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-fxmss-shapes"
---

# Wallet: FXMSS structure and work estimates

`Structure::from_bytes` reads the shape tag first. Tag 0 accepts any byte as
an unbalanced depth; tag 1 goes through `balanced`, which caps depth at 64.
`to_bytes` writes the same two fields in that order.

For positive depths, both counts use depth plus one for an unbalanced tree
and a power of two for a balanced tree. At balanced depth 64, `None` means
the count does not fit in `u64`, not that the tree has no leaves.
At depth zero, `capacity` returns zero while `leaf_count` returns one.
R1 excludes depth zero for both prescribed shapes (SPC-fxmss-shapes).

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
