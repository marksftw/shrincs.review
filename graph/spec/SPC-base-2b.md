---
id: "SPC-base-2b"
type: "spec-section"
title: "SHRINCS.md: base_2b, shifts and XOR helpers"
summary: "The remaining Utilities: integer shift semantics, bitwise XOR and the xor helper, and base_2b, which splits bytes into b-bit digits and matches FIPS 205 Algorithm 4 with enough input bits."
authors: [6456095, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "538-607"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L538-L607"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-value-types"
    note: "uses the integer operators and ceildiv defined at the start of Utilities"
license: "MIT"
---

# base_2b, shifts and XOR helpers

The remaining Utilities: integer shift semantics, bitwise XOR and the xor helper, and base_2b, which splits bytes into b-bit digits and matches FIPS 205 Algorithm 4 with enough input bits.

- Location: `SHRINCS.md` lines 538-607 at R0 (confirmed). The first subsection (Integer shifts) is at line 538 and the next section (`### Building Blocks`) at line 608. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
