---
id: "SPC-h-grind"
type: "spec-section"
title: "SHRINCS.md: H_grind: the grinding hash"
summary: "The tweakable hash used to search for a WOTS+C counter. It hashes pk_seed, the first 10 bytes of the address, a 32-byte digest and a 16-bit counter, and keeps the first 16 bytes."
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
    lines: "994-1022"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L994-L1022"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "part-of"
    target: "SPC-tweakable-hash"
  - type: "depends-on"
    target: "SPC-adrs"
  - type: "depends-on"
    target: "SPC-padding"
license: "MIT"
---

# H_grind: the grinding hash

The tweakable hash used to search for a WOTS+C counter. It hashes pk_seed, the first 10 bytes of the address, a 32-byte
digest and a 16-bit counter, and keeps the first 16 bytes.

- Location: `SHRINCS.md` lines 994-1022 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 994 and
  the next heading ("Pseudorandom Functions") is at line 1023. It is the last subsection of the section pinned by
  `SPC-tweakable-hash` (lines 878-1022). The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
