---
id: "SPC-padding"
type: "spec-section"
title: "SHRINCS.md: Padding"
summary: "Why pk_seed is zero-padded to 64 bytes in most hash calls: it fills one SHA-256 block, so its midstate can be computed once and reused."
authors: [6456095, 23396902]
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
    lines: "476-481"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L476-L481"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
license: "MIT"
---

# Padding

Why pk_seed is zero-padded to 64 bytes in most hash calls: it fills one SHA-256 block, so its midstate can be computed
once and reused.

- Location: `SHRINCS.md` lines 476-481 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading `#### Padding` is at
  line 476, inside Key Generation Inputs (463), and the next section (`### Value Types`) is at line 482. The extent
  was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- The wrappers that use and that skip the padding are defined in the section pinned by `SPC-hash-and-prf-functions`.
- Changed since R0 (lines 460-465): spelling only ("SHA256" to "SHA-256").
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
