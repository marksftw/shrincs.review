---
id: "COD-net-wallet-p2mr-pqc"
type: "code-location"
title: "Wallet P2MR PQC signing and existing signatures"
summary: "sign_pqc checks an existing proprietary signature against the requested hash type and current digest before calling the SHRINCS signer. New signatures have a mandatory hash-type byte."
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
    lines: "369-474"
    symbol: "pqc_sighash_type; sign_pqc"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L369-L474"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "depends-on"
    target: "COD-net-wallet-p2mr-inputs"
  - type: "depends-on"
    target: "COD-net-wallet-p2mr-ecc"
  - type: "depends-on"
    target: "COD-net-wallet-p2mr-check"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
    note: "Signing integration through ShrincsSigner::sign_message only."
  - type: "cites"
    target: "SPC-on-managing-state"
    note: "State management is delegated; the PSBT check can avoid another signing call."
license: "MIT"
---

# Wallet P2MR PQC signing and existing signatures

The PQC path maps Default to All before computing the digest. For a matching key, the
lookup uses both key and leaf hash. The callback supplied to `check_signature` returns that
digest only for the selected hash type. A successful check skips signing, including when a
later occurrence of the key finds a signature just inserted.

Otherwise `sign_ecc_parts` receives zero auxiliary bytes. `sign_message` receives the digest
and the resulting ECC prefix, not the trailing hash type. The wallet appends the SHRINCS
result and type byte, records the signature kind and size, then inserts the complete value.
Earlier insertions remain on a later error. State persistence belongs to the delegated signer;
this call site does not implement the counter store. The algorithm link denotes the signing
interface in the wallet's `ab78e53` window, not an assertion of R1 equivalence.
