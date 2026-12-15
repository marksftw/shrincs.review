---
id: "COD-net-node-p521-schnorr"
type: "code-location"
title: "P-521 Schnorr verification (bitcoin-dev p521.cpp, p521.h)"
summary: "BIP 340-style Schnorr verification over P-521 with a SHA-512 tagged challenge (tag P521Schnorr/challenge): 66-byte x-only keys, 132-byte signatures, r below p and s below n, R = sG - eP by a joint double-and-add, and acceptance only for even y with x equal to r."
authors: [23396902, 202880]
agent:
  tool: "codex"
  model: "gpt-6.3-astra"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/p521.cpp"
    blob: "bb13073c6608fbb56b3ed24eea569e7374ad8bae"
    lines: "433-496"
    symbol: "TaggedChallenge; IsValidPubKey; VerifySchnorr"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/p521.cpp#L433-L496"
  - pin: "PIN-R1-net-node"
    path: "src/crypto/p521.h"
    blob: "1bc0b9bd0ac95cd2de0755879d5d14b66ac149eb"
    lines: "1-49"
    symbol: "ELEMENT_SIZE; PUBKEY_SIZE; SIGNATURE_SIZE; IsValidPubKey; VerifySchnorr"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/p521.h#L1-L49"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p521-schnorr"
    note: "TaggedChallenge and VerifySchnorr implement the challenge and acceptance conditions in lines 173–178."
  - type: "depends-on"
    target: "COD-net-node-p521-params"
    note: "VerifySchnorr compares s with CURVE_N and uses the generator coordinates and GetBit."
  - type: "depends-on"
    target: "COD-net-node-p521-field"
    note: "FeFromBytes checks r. IsOdd and FeToBytes allow the final parity and coordinate comparisons."
  - type: "depends-on"
    target: "COD-net-node-p521-group"
    note: "Both public entry points call LiftX. Verification also uses Double, AddAffine and ToAffine."
license: "MIT"
---

# P-521 Schnorr verification (bitcoin-dev p521.cpp, p521.h)

BIP 340-style Schnorr verification over P-521 with a SHA-512 tagged challenge (tag P521Schnorr/challenge): 66-byte
x-only keys, 132-byte signatures, r below p and s below n, R = sG - eP by a joint double-and-add, and acceptance only
for even y with x equal to r.

The challenge is the 512-bit SHA-512 output, used as a scalar without reduction since it is below n. The scalar
multiplication handles s and e together and precomputes G - P, which is the point at infinity when P = G. The code
only verifies, on public data, and claims no constant-time behaviour (`constant_time_claim: false`).

`TaggedChallenge` (433–450) hashes the two tag digests, the original 66 bytes of `r`, the x-only key
and the caller's message in order. It copies the 64-byte digest into the last 64 bytes of a zero-filled
66-byte scalar. `VerifySchnorr` (459–494) checks `r` with the field decoder and compares the fixed-width
big-endian bytes of `s` directly with the group order.

The generic P2MR checker (`COD-net-node-p2mr-checksignature`) calls `VerifySchnorr` through a wrapper.
The Tripwire derivation test (`COD-net-node-p2mr-tripwire-tests`) calls `IsValidPubKey` to select a
candidate x coordinate. That entry point checks the length and calls `LiftX` (454–457).

Location: `src/crypto/p521.cpp` lines 433-496; `src/crypto/p521.h` lines 1-49 of `shrincsnet/bitcoin-dev` at
`d8b78453` (`PIN-R1-net-node`, first party). P-521 is not part of SHRINCS, so no SHRINCS spec section covers this
code; the node's own specification is `doc/p2mr-pqc.md`. Blobs as listed in the pin record. Structural description in
our own words; correctness is not judged here.
