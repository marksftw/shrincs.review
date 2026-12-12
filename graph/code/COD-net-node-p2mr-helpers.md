---
id: "COD-net-node-p2mr-helpers"
type: "code-location"
title: "P2MR Tripwire script, marker and ECC-spend probe (bitcoin-dev p2mr.cpp)"
summary: "The Tripwire's 66-byte P-521 key with no known secret, the two-identical-leaf Tripwire script built from it, the marker outpoint that records the trip in the UTXO set, and a policy probe for inputs that may spend the ECC leaf version."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/script/p2mr.cpp"
    blob: "278cd0967b1820b5cfd21f2438c3ae7f04743952"
    lines: "16-58"
    symbol: "P2MR_TRIPWIRE_NUMS_KEY; GetP2MRTripwireScript; GetP2MRTripwireMarker; MaySpendP2MREccLeaf"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/p2mr.cpp#L16-L58"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-tripwire"
license: "MIT"
---

# P2MR Tripwire script, marker and ECC-spend probe (bitcoin-dev p2mr.cpp)

The Tripwire's 66-byte P-521 key with no known secret, the two-identical-leaf Tripwire script built from it, the
marker outpoint that records the trip in the UTXO set, and a policy probe for inputs that may spend the ECC leaf
version.

`GetP2MRTripwireScript` hashes one `<K> OP_CHECKSIG` leaf of version 0xc4 and pairs it with itself, so the tree has
two equal leaves and is not a one-leaf tree. The marker outpoint is the SHA-256 of a fixed tag, index 0. The trip
conditions that use these are in `src/validation.cpp` (see `GRV-000003`).

`MaySpendP2MREccLeaf` drops an annex, then reports whether any input's control block has the P2MR shape and leaf
version 0xc4.

Location: `src/script/p2mr.cpp` lines 16-58 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first party;
spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; correctness is not
judged here.
