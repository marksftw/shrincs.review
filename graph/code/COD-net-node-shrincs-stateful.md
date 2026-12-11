---
id: "COD-net-node-shrincs-stateful"
type: "code-location"
title: "Stateful path: WOTS+C key recovery and FXMSS root (bitcoin-dev shrincs.cpp)"
summary: "wots_c_pubkey_from_sig reads the 16-bit counter, maps the digest with H_grind to 32 digits, returns nothing unless they sum to 240, then walks the chains with F and compresses with T_sf. fxmss_pubkey_from_sig climbs one H per level of leaf depth; ShiftRight keeps shifts of 64 or more defined."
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
    lines: "168-172"
    symbol: "ShiftRight"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L168-L172"
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.cpp"
    blob: "74d6838f409dd5d9856c448f94de7663683cc78b"
    lines: "295-331"
    symbol: "wots_c_pubkey_from_sig; fxmss_pubkey_from_sig"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L295-L331"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-wots-c"
  - type: "implements"
    target: "SPC-wots-chains"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-h-grind"
license: "MIT"
---
# Stateful path: WOTS+C key recovery and FXMSS root (bitcoin-dev shrincs.cpp)

wots_c_pubkey_from_sig reads the 16-bit counter, maps the digest with H_grind to 32 digits, returns nothing unless
they sum to 240, then walks the chains with F and compresses with T_sf. fxmss_pubkey_from_sig climbs one H per level
of leaf depth; ShiftRight keeps shifts of 64 or more defined.

`wots_c_pubkey_from_sig` contains wots_c_map_digest and wots_c_chain_iter inline. The grind address, the chain
addresses and the public key address all carry the leaf's height and index. Any counter whose digits sum to 240 is
accepted; the verifier does not ask for the smallest one, which R1 requires of signers only.

`fxmss_pubkey_from_sig` takes the leaf height and index from the caller and knows nothing about the tree shape. At
level l the running node sits at index leaf_index shifted right by l; its parent address has height leaf_height + l +
1 and half that index, and the low bit chooses the child order. The depth can reach 255 while the index has 64 bits,
so from level 64 upward the shifted index is zero and the node is always a left child. `ShiftRight` returns zero for
those shifts, which a plain C++ shift would leave undefined.

The bound on the leaf index is checked by the caller (`COD-net-node-shrincs-verify`), not here. At `f6ec72b` the
spec's fxmss_pubkey_from_sig also asserts that bound; R1 drops the assertion and leaves the check to shrincs_verify,
as this code does.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): counter parsing, the constant-sum test, chain bounds, the three address types and the parent computation
match both. The two `assert`s on signature size hold because Verify checks the exact total length first.

Location: `src/crypto/shrincs.cpp` lines 168-172; `src/crypto/shrincs.cpp` lines 295-331 of `shrincsnet/bitcoin-dev`
at `d8b78453` (`PIN-R1-net-node`, first party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural
description in our own words; nothing is copied from the source.
