---
id: "CON-fors"
type: "concept"
title: "FORS few-time signature"
summary: "Forest of Random Subsets, the few-time signature at the bottom of SLH-DSA: k Merkle trees of height a, where the digest picks one leaf per tree to reveal. Security falls slowly with each reuse, so stateless signing can tolerate repeated keys. SHRINCS uses k = 10, a = 13."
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
    target: "SPC-fors"
  - type: "instance-of"
    target: "CON-digital-signature"
  - type: "depends-on"
    target: "CON-merkle-tree"
  - type: "depends-on"
    target: "CON-tweakable-hash"
sources:
  - url: "https://eprint.iacr.org/2019/1086"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
license: "MIT"
---

# FORS few-time signature

FORS was introduced with SPHINCS+ (ePrint 2019/1086) and is standardised in FIPS 205. A FORS key is
a forest of `k` Merkle trees (`CON-merkle-tree`), each of height `a`, whose leaves are hashes of secret
values. The public key compresses the `k` roots into one hash.

- **Signing.** A `k * a`-bit digest is split into `k` indexes of `a` bits; for each tree the signer
  reveals the secret leaf at that index and its authentication path.
- **Verification.** Hash each revealed secret, walk its path to a root, and compress the `k` roots;
  the result must equal the FORS public key (which the hypertree above has certified).

**Few-time security.** Each signature reveals one secret per tree. A forger needs a message whose `k`
indexes all hit secrets that earlier signatures already revealed. With `2^a` leaves per tree and
indexes chosen by a randomized digest (`CON-message-digest`), that probability stays tiny for a
bounded number of signatures and rises only gradually, which is why SLH-DSA can reuse a FORS key when
its pseudorandom leaf choice repeats. The formal notion is interleaved target-subset resilience.

**In SHRINCS** (stateless path): `k = 10`, `a = 13`, a 130-bit (17-byte) FORS digest, a 2240-byte FORS
signature, and node indexes counted across the whole forest. Every node is a tweakable hash call
(`CON-tweakable-hash`) under a FORS address.
