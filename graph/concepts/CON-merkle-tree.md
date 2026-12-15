---
id: "CON-merkle-tree"
type: "concept"
title: "Merkle tree and authentication path"
summary: "A binary hash tree whose root commits to all its leaves; a leaf is proven by the sibling hashes on its path to the root. In hash-based signatures the leaves are one-time public keys and the root is the public key. SHRINCS uses Merkle trees in XMSS, FXMSS and FORS."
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
  - type: "explains"
    target: "SPC-xmss"
  - type: "explains"
    target: "SPC-fxmss"
  - type: "explains"
    target: "SPC-fors"
  - type: "depends-on"
    target: "CON-hash-function"
sources:
  - url: "https://doi.org/10.1007/0-387-34805-0_21"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8391"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
license: "MIT"
---

# Merkle tree and authentication path

A Merkle tree (Merkle, "A Certified Digital Signature", CRYPTO '89) hashes leaves in pairs, then
the results in pairs, up to a single root. Anyone holding the root can check that a value is a leaf
at a given position from the **authentication path**: the sibling hash at each level. Recomputing the
parents up the path must give the root, so forging a path needs a hash collision or preimage.

In a hash-based signature the leaves are one-time public keys and the root is the public key; a
signature is a one-time signature plus the authentication path of its leaf.

**Direction matters.** The position of the leaf decides, at each level, whether the running hash is
the left or the right input. Hashing the pair in a fixed order (rather than sorting it) and binding
each node's height and index into the hash call is what stops one tree's paths from being reused at
other positions.

**In SHRINCS** every Merkle node is computed with the tweakable hash `H` under an address naming the
node being computed (`CON-adrs`):

- **XMSS** (stateless): balanced trees of height 9, stacked into the SLH-DSA hypertree
  (`CON-hypertree`).
- **FXMSS** (stateful, `CON-fxmss`): one tree of fixed root height 255 whose leaves may sit at
  different depths (UXMSS, BXMSS).
- **FORS** (stateless): 10 trees of height 13 whose roots are compressed into the FORS public key.
