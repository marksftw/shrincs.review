---
id: "COD-net-node-shrincs-hypertree"
type: "code-location"
title: "XMSS root recovery and hypertree verification (bitcoin-dev shrincs.cpp)"
summary: "xmss_pubkey_from_sig recovers a WOTS-TW key from the first 560 bytes of a 704-byte layer signature and climbs 9 authentication nodes with H. hypertree_verify chains 5 such layers, taking each next leaf from the low 9 bits of the tree index, and compares the result with sl_root."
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
    lines: "202-223"
    symbol: "xmss_pubkey_from_sig; hypertree_verify"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L202-L223"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-xmss"
  - type: "implements"
    target: "SPC-hypertree"
  - type: "implements"
    target: "SPC-adrs"
license: "MIT"
---
# XMSS root recovery and hypertree verification (bitcoin-dev shrincs.cpp)

xmss_pubkey_from_sig recovers a WOTS-TW key from the first 560 bytes of a 704-byte layer signature and climbs 9
authentication nodes with H. hypertree_verify chains 5 such layers, taking each next leaf from the low 9 bits of the
tree index, and compares the result with sl_root.

In `xmss_pubkey_from_sig`, level k uses an XMSS tree address with tree height k + 1 and tree index equal to the key
pair index shifted right by k + 1; bit k of the key pair index says whether the running node is the right child.

In `hypertree_verify`, layer j verifies the previous layer's root (first the FORS public key) under the tree at the
current tree index, then sets the leaf index to the low 9 bits of the tree index and shifts the tree index right by 9.
The final comparison with sl_root uses `std::ranges::equal` on public values.

The XMSS address at line 208 uses two separate heights. The first byte identifies the hypertree layer.
The second payload word records the parent height within that layer's XMSS tree. The first payload word
stays zero and the third holds the parent index, as specified in `SPC-adrs`.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): the addresses, child ordering and index updates match both. R1 adds entry assertions (key pair index and
leaf index below 2^9, tree index below 2^36); the only caller masks both values to those widths first
(`COD-net-node-shrincs-slh-dsa`), so they hold. The two `assert`s on signature size hold because the caller checks the
total stateless length.

Location: `src/crypto/shrincs.cpp` lines 202-223 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
