---
id: "CON-hypertree"
type: "concept"
title: "Hypertree"
summary: "Layers of XMSS trees in which each one-time leaf signs the root of a tree one layer down, so a single public root covers an enormous number of bottom leaves without building them up front. SHRINCS uses 5 layers of height 9: 2^45 bottom leaves, each certifying a FORS key."
authors: [6456095, 3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
links:
  - type: "depends-on"
    target: "CON-merkle-tree"
  - type: "explains"
    target: "SPC-hypertree"
  - type: "depends-on"
    target: "CON-wots-tw"
  - type: "explains"
    target: "SPC-xmss"
sources:
  - url: "https://eprint.iacr.org/2014/795"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8391"
    accessed: "2026-12-10"
license: "MIT"
---

# Hypertree

A single Merkle tree (`CON-merkle-tree`) of one-time keys must be built in full before its root,
the public key, is known. A hypertree avoids that. It stacks `d` layers of small XMSS trees of height
`h'`: the top tree's root is the public key, and each one-time (WOTS-TW, `CON-wots-tw`) leaf of a tree
signs the root of one tree in the layer below. The bottom layer's leaves then have `2^(d * h')`
positions in total, yet a signer only ever builds the `d` small trees on one path.

Because every tree is generated deterministically from the secret seed and its address, the same
child root is always certified by the same leaf with the same signature, so certifying a tree twice
reuses nothing. A hypertree signature is the `d` XMSS signatures along that path (one-time signature
plus authentication path per layer).

The construction comes from SPHINCS (Bernstein et al., ePrint 2014/795) and is the XMSS^MT idea of
RFC 8391 used statelessly; FIPS 205 standardises it inside SLH-DSA (`CON-slh-dsa`).

**In SHRINCS** (stateless path only): `d = 5`, `h' = 9`, so `h = 45`, `2^45` bottom leaves and a
5 * 704 = 3520-byte hypertree signature. The message digest picks the bottom tree (36 bits) and leaf
(9 bits), and that leaf certifies the FORS key that signs the message. The stateful path uses a single
flexible tree (FXMSS) instead.
