---
id: "COD-net-wallet-p521-sign"
type: "code-location"
title: "Wallet P-521 Schnorr signing"
summary: "SecretKey::sign accepts a variable-length message and 32 auxiliary bytes. It derives a wide nonce but uses one SHA-512 digest for the challenge, returning two 66-byte fields."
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
    path: "crates/p521/src/lib.rs"
    blob: "0e7cdea5cb02f43d247fb92470c5d188d0f1167b"
    lines: "1-15"
    symbol: "crate scheme description"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/src/lib.rs#L1-L15"
  - pin: "PIN-R1-net-wallet"
    path: "crates/p521/src/lib.rs"
    blob: "0e7cdea5cb02f43d247fb92470c5d188d0f1167b"
    lines: "197-235"
    symbol: "SecretKey::sign"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/src/lib.rs#L197-L235"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "depends-on"
    target: "COD-net-wallet-p521-keys"
  - type: "cites"
    target: "SPC-checksigmux-bip340"
    note: "Contrast only: P-521 and SHA-512, not the draft BIP 340 entry."
license: "MIT"
---

# Wallet P-521 Schnorr signing

`SecretKey::sign` takes an arbitrary byte slice and 32 auxiliary bytes.
The signer selects the secret scalar sign for an even-y public point. An auxiliary hash
mixes that scalar with the caller's bytes. Two nonce hashes bind the result, public x and
message with distinct prefixes. The signer combines them modulo the order, asserts nonzero
and adjusts the nonce sign for even y.

The challenge binds nonce x, public x and the message. The response adds the adjusted nonce
to the challenge times the adjusted secret. The returned bytes contain nonce x followed by
the response; the PSBT caller handles hash-type framing. The local verification call is a
debug assertion. This P-521 variant is not the BIP 340 dispatch entry in CHECKSIGMUX.
