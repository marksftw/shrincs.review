---
id: "COD-net-wallet-keygen"
type: "code-location"
title: "Wallet: Two-root key generation and leaf budget"
summary: "keygen_with_limit checks the computational leaf count before building either root. It stores both results in the secret key and derives the public key from it."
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
    lines: "80-82"
    symbol: "DEFAULT_MAX_LEAVES"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L80-L82"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "213-221"
    symbol: "leaf_count"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L213-L221"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "484-533"
    symbol: "check_tree_size; keygen; keygen_with_limit"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L484-L533"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
---

# Wallet: Two-root key generation and leaf budget

`keygen` supplies a default budget of 2^16 leaves. The explicit-limit path
returns `TreeTooLarge` for a count above budget or one that `leaf_count`
cannot represent. This is a wallet work limit, not a shape tag check.

The public seed initializes the hasher. With the secret seed, `xmss_root`
builds the stateless top-layer root at tree index zero. `fxmss_node` starts
at index zero and full height with the requested shape and depth. The
wallet stores the original seed, stateless root, structure and stateful
root before calling `public_key`. A depth-zero structure costs one leaf
here; R1 key generation rejects that depth (SPC-shrincs-algorithms).

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
