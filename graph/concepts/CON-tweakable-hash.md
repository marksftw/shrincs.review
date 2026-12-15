---
id: "CON-tweakable-hash"
type: "concept"
title: "Tweakable hash"
summary: "A hash that takes a public seed and a per-call tweak besides its input, so each call acts as a separate function and an attack on one call does not carry over to another. In SHRINCS the seed is pk_seed and the tweak is the address (ADRS) of the call."
authors: [6456095]
agent:
  tool: "claude-code"
  model: "claude-mythos-5-2"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
links:
  - type: "instance-of"
    target: "CON-hash-function"
  - type: "explains"
    target: "SPC-tweakable-hash"
  - type: "explains"
    target: "SPC-hash-and-prf-functions"
  - type: "explains"
    target: "SPC-message-digests"
    note: "The stateful message digest H_msg_sf is described there as a tweakable hash."
  - type: "depends-on"
    target: "CON-adrs"
    note: "The address is the tweak."
sources:
  - url: "https://eprint.iacr.org/2019/1086"
    accessed: "2026-12-10"
  - url: "https://csrc.nist.gov/pubs/fips/205/final"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8391.txt"
    accessed: "2026-12-10"
license: "MIT"
---

# Tweakable hash

A tweakable hash is a hash function with two inputs besides the data: a public seed, fixed for one key pair, and a
tweak that changes with every call. Each pair of seed and tweak selects what behaves like a separate hash function.
The aim is that a value computed at one place in a signature cannot be reused at another place, and that an attack on
one call does not carry over to the others.

## In SHRINCS (baseline R0)

- The seed is the 16-byte `pk_seed`. The tweak is the address `ADRS`, which names the position of the call inside
  the scheme (`CON-adrs`).
- The section pinned by `SPC-tweakable-hash` defines six functions: `T_sl`, `T_sf`, `T_k`, `F`, `H` and `H_grind`.
  Each one hashes the seed, zero bytes that fill the first 64-byte SHA-256 block, the serialised address and then its
  input, and keeps the first 16 bytes of the SHA-256 output.
- The specification's implementation notes say that the first five differ only in the length of their third input.
  `H_grind` is the exception: it hashes only the first 10 bytes of the address and ends with a 16-bit counter.
- The specification also describes the stateful message digest `H_msg_sf` as a tweakable hash. Its tweak is the
  height and index of the signing leaf, its output is 32 bytes, and it does not pad `pk_seed`
  (`SPC-message-digests`).

## Background and standard references

- The term comes from the SPHINCS+ paper (Bernstein, Hülsing, Kölbl, Niederhagen, Rijneveld and Schwabe, "The
  SPHINCS+ Signature Framework", CCS 2019), which introduces tweakable hash functions as an abstraction that allows
  one security analysis to cover hash-based signature schemes.
- FIPS 205, published on 13 August 2024, standardises SLH-DSA, which is based on SPHINCS+.
- RFC 8391 (XMSS) is an earlier design with the same goal. Section 2.5 gives every hash call its own key and bitmask,
  derived from a seed and a 32-byte address.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on
it.
