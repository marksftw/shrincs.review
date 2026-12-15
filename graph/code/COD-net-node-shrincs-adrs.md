---
id: "COD-net-node-shrincs-adrs"
type: "code-location"
title: "ADRS type values and 22-byte packing (bitcoin-dev shrincs.cpp)"
summary: "The nine address type values the verifier uses (0 to 4 stateless; 16, 17, 18 and 22 stateful) and struct Adrs, which packs a height byte, a big-endian 64-bit index, the type byte and three big-endian 32-bit payload words into 22 bytes. The PRF-only types 5, 6 and 21 are absent."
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
    lines: "58-94"
    symbol: "SL_WOTS_TW_HASH; SL_WOTS_TW_PK; SL_XMSS_TREE; SL_FORS_TREE; SL_FORS_ROOTS; SF_WOTS_C_HASH; SF_WOTS_C_PK; SF_FXMSS_TREE; SF_WOTS_C_GRIND; Node; Bytes; ADRS_SIZE; Adrs; Adrs::Pack"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L58-L94"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-adrs"
license: "MIT"
---
# ADRS type values and 22-byte packing (bitcoin-dev shrincs.cpp)

The nine address type values the verifier uses (0 to 4 stateless; 16, 17, 18 and 22 stateful) and struct Adrs, which
packs a height byte, a big-endian 64-bit index, the type byte and three big-endian 32-bit payload words into 22 bytes.
The PRF-only types 5, 6 and 21 are absent.

One struct serves both address formats: `height` is the hypertree layer on the stateless path and the FXMSS node
height on the stateful path, and `index` is the tree address or the node index. The three payload words default to
zero, and each call site sets only the words its type uses, by name. The spec instead has one record type per address
type; the packed bytes are the same. The lines also define the aliases `Node` (16 bytes) and `Bytes` (a read-only byte
span).

Payload use at each call site, read against the spec's payload table:

- WOTS-TW hash: word1 key pair index, word2 chain index, word3 hash step.
- WOTS-TW public key and FORS roots: word1 key pair index.
- XMSS tree: word2 tree height, word3 tree index; word1 stays zero.
- FORS tree: word1 key pair index, word2 tree height, word3 forest-wide tree index.
- WOTS+C hash: word2 chain index, word3 hash step; word1 stays zero.
- WOTS+C public key, FXMSS tree and grind: no payload.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): the type values, the field order and widths, and all nine payload layouts match both. Types 5, 6 and 21
serve the secret-key PRFs, which a verifier never calls.

Location: `src/crypto/shrincs.cpp` lines 58-94 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
