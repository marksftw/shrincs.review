---
id: "COD-net-node-shrincs-fors"
type: "code-location"
title: "FORS public key from signature (bitcoin-dev shrincs.cpp)"
summary: "fors_pubkey_from_sig reads ten 13-bit indexes from the 17-byte digest with an inline base_2b, hashes each revealed secret with F, climbs 13 authentication nodes per tree with H, and compresses the ten roots with T_k. The hypertree layer in every address is fixed at 0."
authors: [69010457, 685131]
agent:
  tool: "claude-code"
  model: "claude-fable-5-2"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.cpp"
    blob: "74d6838f409dd5d9856c448f94de7663683cc78b"
    lines: "225-253"
    symbol: "fors_pubkey_from_sig"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L225-L253"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-base-2b"
  - type: "implements"
    target: "SPC-adrs"
license: "MIT"
---
# FORS public key from signature (bitcoin-dev shrincs.cpp)

fors_pubkey_from_sig reads ten 13-bit indexes from the 17-byte digest with an inline base_2b, hashes each revealed
secret with F, climbs 13 authentication nodes per tree with H, and compresses the ten roots with T_k. The hypertree
layer in every address is fixed at 0.

The index extraction keeps a bit accumulator: it reads digest bytes until 13 bits are available, takes the top 13 as
the index and keeps the remainder. Ten indexes need 130 bits, and the loop reads exactly the 17 digest bytes; the
accumulator never holds more than 20 bits.

For tree i with index x, the forest-wide tree index is i * 2^13 + x. The leaf is F over the 16-byte secret with a FORS
tree address of height 0; level j then uses height j + 1 and the tree index shifted right by j + 1, with bit j
choosing the child order. Each tree takes 14 * 16 bytes of the 2240-byte signature. The 160 bytes of roots are hashed
with a FORS roots address.

The spec's function takes the layer as a parameter and its caller passes 0; here the 0 is written into the addresses
directly.

In the `SPC-adrs` layout, the layer and the FORS tree height occupy different fields. Lines 245 and 247
keep the layer at zero while the second payload word rises from zero to 13. At line 252 the roots
address retains the key pair index and clears both tree coordinates by using their zero defaults.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): index extraction, addresses, child order and the final compression match both; R1 only builds the root
list differently. The two `assert`s (signature and digest size) hold for the only caller.

Location: `src/crypto/shrincs.cpp` lines 225-253 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
