---
id: "COD-net-wallet-p2mr-inputs"
type: "code-location"
title: "Wallet P2MR signing inputs and key versions"
summary: "The wallet distinguishes a PSBT field that advertises a leaf from a script that parses and commits to the prevout. Its sighash wrapper passes the leaf hash and the individual key version to mux_sighash."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "63-83"
    symbol: "hybrid signatures and PSBT fields"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L63-L83"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "173-234"
    symbol: "p2mr_sighash; InputLeaf; input_leaves; has_leaves; is_finalized"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L173-L234"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "253-266"
    symbol: "key_is_ours"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L253-L266"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
license: "MIT"
---

# Wallet P2MR signing inputs and key versions

Both signers use these filters. `has_leaves` looks only at proprietary field identifiers.
`input_leaves` also checks the
script and control data against the spent output via `verify_p2mr_commitment`, then asks
`MrLeaf::parse_script` for a supported template. Failed candidates drop out of the iterator.
Either final script field marks the input as finalized for the signing loops.

The hash wrapper uses `MrKey::key_version`, not the leaf version. It forwards
that value and the leaf hash to `mux_sighash`. The module lists PQC key
versions `0x01`, `0x03` and `0x07`, versus zero or `0x06` for ECC. `key_is_ours` compares
only components required by the candidate, so supplying an extra key does not add a signature
part. These are wallet selection and message rules, not SHRINCS key generation.
