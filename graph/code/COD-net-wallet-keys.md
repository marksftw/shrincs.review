---
id: "COD-net-wallet-keys"
type: "code-location"
title: "Wallet: Key encoding and public key extraction"
summary: "The wallet projects a public key from stored fields of the secret key. Its byte constructor parses the tree structure without rebuilding either root."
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
    lines: "336-377"
    symbol: "PublicKey; from_slice; pk_seed; sl_root; sf_root"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L336-L377"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "427-465"
    symbol: "SecretKey; from_bytes; public_key; structure"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L427-L465"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-shrincs-keys"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
---

# Wallet: Key encoding and public key extraction

`PublicKey::from_slice` checks the width. Its accessors divide the 48 bytes
into the public seed, stateless root and stateful root, in that order.
`SecretKey::public_key` copies bytes 32–63 and 66–81 (zero-based, inclusive)
from the 82-byte representation. The skipped pair holds the FXMSS shape
and depth, not a signing counter.

`SecretKey::from_bytes` decodes that pair and retains the supplied roots.
The links cover the key layout and public projection. They do not attribute
R1's key-generation equality check on import to this constructor
(SPC-shrincs-keys).

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
