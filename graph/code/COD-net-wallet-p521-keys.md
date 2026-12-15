---
id: "COD-net-wallet-p521-keys"
type: "code-location"
title: "Wallet P-521 key encodings and scalar helpers"
summary: "The wallet crate distinguishes imported 66-byte secret scalars from seed-derived keys. Public keys store only x; decoding requires an even-y lift whose x bytes match the input."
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
    lines: "36-43"
    symbol: "SECRET_KEY_SIZE; PUBLIC_KEY_SIZE; SIGNATURE_SIZE; ELEMENT_SIZE"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/src/lib.rs#L36-L43"
  - pin: "PIN-R1-net-wallet"
    path: "crates/p521/src/lib.rs"
    blob: "0e7cdea5cb02f43d247fb92470c5d188d0f1167b"
    lines: "65-124"
    symbol: "tagged_hash; scalar_from_512; scalar_from_1024; lift_x; PublicKey"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/src/lib.rs#L65-L124"
  - pin: "PIN-R1-net-wallet"
    path: "crates/p521/src/lib.rs"
    blob: "0e7cdea5cb02f43d247fb92470c5d188d0f1167b"
    lines: "147-195"
    symbol: "SecretKey; from_slice; from_seed; to_bytes; public_key"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/p521/src/lib.rs#L147-L195"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
license: "MIT"
---

# Wallet P-521 key encodings and scalar helpers

`SecretKey::from_slice` requires a canonical nonzero scalar. `from_seed` instead derives two
SHA-512 outputs by prefixing the seed with different bytes under the keygen tag. It combines
the outputs in scalar
arithmetic and asserts a nonzero result. `public_key` serializes the x coordinate of the
generator multiple. `PublicKey::from_slice` routes through `lift_x`, which checks both the
width and the coordinate round trip.

The shared hash helper prefixes the input parts with two copies of the tag digest.
`scalar_from_512` left-pads one digest; `scalar_from_1024` combines high and low halves modulo
the group order. Signing uses both conversions. This seed derivation belongs to the deployed
P-521 crate, not the SHRINCS key schedule.
