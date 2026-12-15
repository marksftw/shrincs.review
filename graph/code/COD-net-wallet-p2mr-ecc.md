---
id: "COD-net-wallet-p2mr-ecc"
type: "code-location"
title: "Wallet P2MR ECC signer and shared hybrid prefix"
summary: "sign_p521 signs matching ECC keys once per distinct key within a leaf. The shared sign_ecc_parts helper places any secp256k1 signature before P-521 and includes it in the P-521 message."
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
    lines: "236-251"
    symbol: "P2mrSigned"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L236-L251"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "268-367"
    symbol: "sign_ecc_parts; sign_p521"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L268-L367"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "depends-on"
    target: "COD-net-wallet-p2mr-inputs"
  - type: "depends-on"
    target: "COD-net-wallet-p521-sign"
license: "MIT"
---

# Wallet P2MR ECC signer and shared hybrid prefix

`sign_p521` skips finalized inputs and those without leaf fields. For each eligible ECC key
it checks for an earlier occurrence in the same leaf and skips duplicates. It computes
the leaf-specific digest with all prevouts. It passes caller-supplied auxiliary
bytes to both applicable schemes. P-521 receives the digest alone for a single key, or the
digest followed by the secp256k1 signature for a pair.

Only a non-default hash type adds a trailer. The signer inserts the result under the key and
leaf hash in the input's proprietary map and reports its size with no SHRINCS kind. The ECC
helper also serves `sign_pqc`; that caller supplies its own auxiliary bytes and adds more data.
Neither the P-521 operation nor the optional secp256k1 prefix implements a CHECKSIGMUX entry.
