---
id: "CON-adrs"
type: "concept"
title: "Hash address (ADRS)"
summary: "A 22-byte value naming where in the scheme a hash call happens (layer or height, tree or node index, a type byte and a 12-byte type-specific payload). Used as the tweak of every tweakable hash and PRF, so no two calls in a key share an input domain."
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
    target: "SPC-adrs"
  - type: "explains"
    target: "SPC-tweakable-hash"
  - type: "explains"
    target: "SPC-xmss"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
  - url: "https://eprint.iacr.org/2019/1086"
    accessed: "2026-12-10"
license: "MIT"
---

# Hash address (ADRS)

Every hash call in a hash-based signature should be unique: an input used in one place must not
help an attacker at another. SHRINCS achieves this by giving each call an **address**, which the
tweakable hash (`CON-tweakable-hash`) and the secret-deriving `PRF` take as their tweak.

**Format.** SHRINCS addresses are 22 bytes, the compressed form (`ADRSc`) that FIPS 205 uses inside
its SHA-2 instantiation, rather than FIPS 205's 32-byte address:

- **Prefix, 9 bytes.** On the stateless path: the hypertree layer (1 byte) and the XMSS tree index
  (8 bytes). On the stateful path: the FXMSS node height (1 byte) and node index (8 bytes).
- **Type, 1 byte.** What the call is for: WOTS-TW chain step, key compression or secret derivation,
  XMSS node, FORS node, root compression or secret derivation (stateless types 0-6); WOTS+C chain
  step, key compression, FXMSS node, secret derivation or digest grinding (stateful types 16-18, 21,
  22).
- **Payload, 12 bytes.** Type-specific: for example key-pair index, chain index and step for a chain
  step; tree height and index for a Merkle node. Unused words are zero.

Merkle nodes are addressed by the node being computed (the parent), not its children. The stateful
secret-derivation type also carries the tree shape and depth, so keys for different FXMSS structures
are derived separately. The grinding hash `H_grind` hashes only the first 10 bytes (prefix and type),
because its payload is always zero.

The SPHINCS+ framework analyses these tweaks as making each call a separate target, which is what
removes multi-target attacks from the security bounds.
