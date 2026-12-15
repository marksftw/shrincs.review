---
id: "CON-slh-dsa"
type: "concept"
title: "SLH-DSA (stateless hash-based signature)"
summary: "NIST FIPS 205 (from SPHINCS+): a stateless hash-based signature. A randomized digest picks a FORS key in a hypertree of XMSS trees with WOTS-TW leaves. Standard sets allow 2^64 signatures; SHRINCS stateless path uses a custom 2^40 set, 5776-byte signatures."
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
    target: "SPC-slh-dsa"
  - type: "explains"
    target: "SPC-relation-to-slh-dsa"
  - type: "explains"
    target: "SPC-stateless-parameters"
  - type: "instance-of"
    target: "CON-digital-signature"
  - type: "depends-on"
    target: "CON-hypertree"
  - type: "depends-on"
    target: "CON-fors"
  - type: "depends-on"
    target: "CON-wots-tw"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
  - url: "https://eprint.iacr.org/2019/1086"
    accessed: "2026-12-10"
license: "MIT"
---

# SLH-DSA (stateless hash-based signature)

SLH-DSA is the Stateless Hash-Based Digital Signature Algorithm of NIST FIPS 205 (2024), the
standardised form of SPHINCS+. It avoids the signer state of XMSS or LMS (`CON-stateful-hbs`) by
never choosing a leaf deliberately: each signature uses a pseudorandomly chosen one from a set so large
that repeats are rare, and the few-time FORS layer tolerates the repeats that do happen.

**Structure.**

- A **randomizer** `R` is derived from a secret PRF key, an optional random value and the message; the
  digest `H_msg(R, PK.seed, PK.root, M)` selects a FORS key pair and a message for it.
- **FORS** (`CON-fors`), a few-time scheme of `k` trees of height `a`, signs that digest.
- A **hypertree** (`CON-hypertree`) of `d` layers of XMSS trees of height `h'`, with WOTS-TW leaves
  (`CON-wots-tw`), certifies the FORS public key up to the single root in the public key.

**Parameters.** FIPS 205 standardises twelve sets (SHA2 or SHAKE, categories 1, 3 and 5, small or fast),
all for up to `2^64` signatures per key; SLH-DSA-SHA2-128s has 7856-byte signatures.

**In SHRINCS.** The stateless path is SLH-DSA with a non-standard SHA2 category 1 set: `n = 16`,
`h = 45`, `d = 5`, `h' = 9`, `a = 13`, `k = 10`, `w = 16`, for a `2^40` budget and 5776-byte signatures
(5777 with the SHRINCS indicator byte). The algorithms are FIPS 205's, so a library that accepts custom
parameters can implement it; the message signed is `sf_root || M`, binding the stateless signature to
the stateful key.
