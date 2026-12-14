---
id: "COD-net-wallet-p2mr-descriptors"
type: "code-location"
title: "Wallet P2MR descriptor choices"
summary: "Five builders return two-leaf mr() strings. The choice between leaves is distinct from the requirement to sign with every component of one hybrid key."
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
    lines: "1-40"
    symbol: "module documentation"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L1-L40"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "120-171"
    symbol: "pqc_and_ecc_descriptor; hybrid_and_ecc_descriptor; shrincs_descriptor; pqc_and_ecc_secp256k1_descriptor; hybrid_secp256k1_and_ecc_descriptor"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L120-L171"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
    note: "Comparison only: the draft describes a different dispatch mechanism."
license: "MIT"
---

# Wallet P2MR descriptor choices

All five functions return descriptor strings with two `pk_mr` leaves. The first two
constructors at lines 120–136 pair a P-521 leaf with either a SHRINCS key or a hybrid key.
The latter uses the same P-521 public key on both sides of the tree. The SHRINCS-only builder
at 138–144 repeats one leaf rather than introducing a second key. The last two builders add
secp256k1 to the ECC alternative; only the last also puts it in the PQC key.

These functions format public keys, not signing policies evaluated at runtime. The module
identifies the deployed versions as `0xc2` (PQC) and `0xc4` (ECC). The shared byte `0xc2`
does not make these script-only outputs an implementation of the CHECKSIGMUX draft.
