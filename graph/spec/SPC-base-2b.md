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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "561-630"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L561-L630"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-value-types"
    note: "uses the integer operators and ceildiv defined at the start of Utilities"
license: "MIT"
---

# base_2b, shifts and XOR helpers

The remaining Utilities: integer shift semantics, bitwise XOR and the xor helper, and base_2b, which splits bytes into
b-bit digits and matches FIPS 205 Algorithm 4 with enough input bits.

- Location: `SHRINCS.md` lines 561-630 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The first subsection (Integer
  shifts) is at line 561 and the next section (`### Building Blocks`) at line 631. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 538-607): none.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
