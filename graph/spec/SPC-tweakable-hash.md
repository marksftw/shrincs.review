---
id: "SPC-tweakable-hash"
type: "spec-section"
title: "SHRINCS.md: Tweakable hash functions"
summary: "Defines the six tweakable hash functions T_sl, T_sf, T_k, F, H and H_grind. Each hashes pk_seed, an address and its input with SHA-256 and keeps the first 16 bytes."
authors: [6456095, 3104223]
agent:
  tool: "claude-code"
  model: "claude-mythos-5-2"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "855-999"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L855-L999"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "part-of"
    target: "SPC-hash-and-prf-functions"
  - type: "depends-on"
    target: "SPC-adrs"
  - type: "depends-on"
    target: "SPC-padding"
license: "MIT"
---

# Tweakable hash functions

Defines the six tweakable hash functions T_sl, T_sf, T_k, F, H and H_grind. Each hashes pk_seed, an address and its
input with SHA-256 and keeps the first 16 bytes.

- Location: `SHRINCS.md` lines 855-999 at R0. The heading is at line 855 and the next heading of the same level
  ("Pseudorandom Functions") is at line 1000. The extent was checked against blob
  `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-10.
- Subsections: `T_sl` (line 861), `T_sf` (883), `T_k` (905), `F` (927), `H` (949) and `H_grind` (971, see
  `SPC-h-grind`).
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
