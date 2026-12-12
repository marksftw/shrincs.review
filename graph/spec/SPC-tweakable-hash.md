---
id: "SPC-tweakable-hash"
type: "spec-section"
title: "SHRINCS.md: Tweakable hash functions"
summary: "Defines the six tweakable hash functions T_sl, T_sf, T_k, F, H and H_grind. Each hashes pk_seed, an address and its input with SHA-256 and keeps the first 16 bytes."
authors: [6456095, 3104223, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "878-1022"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L878-L1022"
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

- Location: `SHRINCS.md` lines 878-1022 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 878 and
  the next heading ("Pseudorandom Functions") is at line 1023. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Subsections: `T_sl` (line 884), `T_sf` (906), `T_k` (928), `F` (950), `H` (972) and `H_grind` (994, see
  `SPC-h-grind`).
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
