---
id: "COD-net-node-shrincs-wots-tw"
type: "code-location"
title: "WOTS-TW public key from signature (bitcoin-dev shrincs.cpp)"
summary: "Nibbles splits bytes into 4-bit digits, most significant first (base_2b for b = 4). wots_tw_pubkey_from_sig maps a 16-byte message to 32 digits plus a 3-digit checksum, walks each of the 35 chains from its digit to 15 with F, and compresses the 35 chain ends with T_sl."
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
    lines: "156-166"
    symbol: "Nibbles"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L156-L166"
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.cpp"
    blob: "74d6838f409dd5d9856c448f94de7663683cc78b"
    lines: "174-200"
    symbol: "wots_tw_pubkey_from_sig"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L174-L200"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-wots-tw"
  - type: "implements"
    target: "SPC-wots-chains"
  - type: "implements"
    target: "SPC-base-2b"
  - type: "implements"
    target: "SPC-adrs"
license: "MIT"
---
# WOTS-TW public key from signature (bitcoin-dev shrincs.cpp)

Nibbles splits bytes into 4-bit digits, most significant first (base_2b for b = 4). wots_tw_pubkey_from_sig maps a
16-byte message to 32 digits plus a 3-digit checksum, walks each of the 35 chains from its digit to 15 with F, and
compresses the 35 chain ends with T_sl.

`Nibbles` is a template over the digit count and is also used by the WOTS+C code (`COD-net-node-shrincs-stateful`). It
covers only the 4-bit case of base_2b; the 13-bit case for FORS is written separately (`COD-net-node-shrincs-fors`).

`wots_tw_pubkey_from_sig` contains two spec functions inline:

- wots_tw_message_to_indexes: the checksum is 480 minus the digit sum, and its least significant digit goes into the
  last of the 35 slots, so the three checksum digits are most significant first.
- wots_tw_chain_iter: for chain i the loop runs the hash step j from the digit up to 14, each step with a WOTS-TW hash
  address carrying the key pair index, i and j.

The 560 bytes of chain ends are then hashed with a WOTS-TW public key address. The argument order differs from the
spec's (the hasher replaces pk_seed, and the layer and tree address come last).

The two address layouts in `SPC-adrs` share the layer, tree and key pair. At line 195 the chain step
fills all three payload words with the key pair, chain and step indices. At line 199 the public key
compression keeps only the key pair index. The other two words default to zero in `Adrs` (lines 79–81).

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): digit order, checksum placement, chain bounds and both addresses match; the R1 text of
wots_tw_pubkey_from_sig is identical to `f6ec72b`. The two `assert`s (signature of 560 bytes; enough input bytes for
the digits) hold for the only callers.

Location: `src/crypto/shrincs.cpp` lines 156-166; `src/crypto/shrincs.cpp` lines 174-200 of `shrincsnet/bitcoin-dev`
at `d8b78453` (`PIN-R1-net-node`, first party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural
description in our own words; nothing is copied from the source.
