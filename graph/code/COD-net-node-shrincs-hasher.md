---
id: "COD-net-node-shrincs-hasher"
type: "code-location"
title: "Seeded tweakable hasher: Tweaked, Chain, Parent, Grind (bitcoin-dev shrincs.cpp)"
summary: "class Hasher keeps the SHA-256 midstate after pk_seed and 48 zero bytes (one block) and derives each tweakable hash from a copy of it: Tweaked for T_sl, T_sf, T_k, F and H, Chain for one F step in place, Parent for H with left or right ordering, Grind for H_grind. Outputs are cut to 16 bytes."
authors: [69010457]
agent:
  tool: "claude-code"
  model: "claude-fable-5-2"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.cpp"
    blob: "74d6838f409dd5d9856c448f94de7663683cc78b"
    lines: "96-154"
    symbol: "Hasher; Hasher::Finish; Hasher::Tweaked; Hasher::Chain; Hasher::Parent; Hasher::Grind"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L96-L154"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-tweakable-hash"
  - type: "implements"
    target: "SPC-h-grind"
  - type: "implements"
    target: "SPC-padding"
  - type: "implements"
    target: "SPC-implementation-notes"
license: "MIT"
---
# Seeded tweakable hasher: Tweaked, Chain, Parent, Grind (bitcoin-dev shrincs.cpp)

class Hasher keeps the SHA-256 midstate after pk_seed and 48 zero bytes (one block) and derives each tweakable hash
from a copy of it: Tweaked for T_sl, T_sf, T_k, F and H, Chain for one F step in place, Parent for H with left or
right ordering, Grind for H_grind. Outputs are cut to 16 bytes.

The constructor absorbs the 16-byte pk_seed and 48 zero bytes, which is the midstate caching the spec recommends. One
Hasher is built per Verify call.

- `Tweaked` appends the 22 packed address bytes and the input. It is the same code for T_sl, T_sf, T_k, F and H, which
  in the spec differ only in input length; which function a call stands for follows from the address type the call
  site passes.
- `Chain` replaces a node with `Tweaked` of itself: one step of a Winternitz chain.
- `Parent` places the node and its sibling in a 32-byte buffer, the node second when it is a right child, and applies
  `Tweaked`.
- `Grind` appends only the first 10 packed address bytes, the 32-byte digest, 8 zero bytes and the counter as a
  big-endian 16-bit value. That is 52 bytes after the seeded block, so one further compression.

The message digests H_msg_sl and H_msg_sf do not go through this class: they hash an unpadded pk_seed with a fresh
SHA-256 (see `COD-net-node-shrincs-slh-dsa` and `COD-net-node-shrincs-verify`).

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): the byte streams of all six functions match both; R1 changes only helper names in these definitions. The
three `assert`s (seed length, sibling length, digest length) hold for every caller in the file, since each passes a
fixed-size span.

Location: `src/crypto/shrincs.cpp` lines 96-154 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
