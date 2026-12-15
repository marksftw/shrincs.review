---
id: "COD-net-wallet-p521-verify"
type: "code-location"
title: "Wallet P-521 Schnorr verification"
summary: "The byte-slice verifier reconstructs a nonce point from the response and challenge. It excludes the identity and requires even y and an exact x-byte match. PublicKey::verify delegates to it."
authors: [255730659, 210163398]
agent:
  tool: "codex"
  model: "gpt-6"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "crates/p521/src/lib.rs"
    blob: "0e7cdea5cb02f43d247fb92470c5d188d0f1167b"
    lines: "126-130"
    symbol: "PublicKey::verify"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/src/lib.rs#L126-L130"
  - pin: "PIN-R1-net-wallet"
    path: "crates/p521/src/lib.rs"
    blob: "0e7cdea5cb02f43d247fb92470c5d188d0f1167b"
    lines: "244-271"
    symbol: "verify"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/src/lib.rs#L244-L271"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "depends-on"
    target: "COD-net-wallet-p521-keys"
  - type: "implements"
    target: "SPC-net-node-p521-schnorr"
    note: "The wallet implements the P2MR document's challenge calculation and verification equation."
  - type: "cites"
    target: "COD-net-node-p521-schnorr"
    note: "Node-side counterpart for the same signature format."
license: "MIT"
---

# Wallet P-521 Schnorr verification

The method takes the message before the signature; the free function takes public key,
signature, then message. The latter is the interface used for P2MR signature parts. It
requires 132 signature bytes, lifts the x-only key and decodes the second half as a scalar.

The verifier hashes the first half, public key and message under the challenge tag. It
subtracts the challenge multiple of the public point from the response multiple of the
generator. The first half is compared directly with the reconstructed x coordinate, not
parsed as a scalar. This is the wallet counterpart of the node's P-521 check, not a SHRINCS
verification routine or a claim of cross-implementation equivalence.

The P2MR specification bounds the two signature fields differently. The wallet enforces
the group-order bound on the response during scalar decoding (lines 256–262). It enforces
the field-prime bound on the first field by comparing its original bytes with the canonical
x coordinate of the reconstructed point (lines 263–270). The shared reference cases are
indexed in `COD-net-wallet-p521-vector-tests`.
