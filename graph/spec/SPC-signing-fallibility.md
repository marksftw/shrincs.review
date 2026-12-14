---
id: "SPC-signing-fallibility"
type: "spec-section"
title: "SHRINCS.md: On signing fallibility"
summary: "The three ways shrincs_sign can fail: a context over 255 bytes, an invalid FXMSS structure (unknown shape, depth zero, balanced depth above 64), and WOTS+C grind exhaustion, which propagates up from wots_c_sign. Also when implementations may treat signing as infallible."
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
    lines: "3343-3356"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L3343-L3356"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-c"
    note: "the grind whose exhaustion it discusses"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "propagates the error through fxmss_sign"
  - type: "depends-on"
    target: "SPC-shrincs-algorithms"
    note: "the shrincs_sign error returns it describes"
  - type: "depends-on"
    target: "SPC-contexts"
license: "MIT"
---

# On signing fallibility

The three ways shrincs_sign can fail: a context over 255 bytes, an invalid FXMSS structure (unknown shape, depth zero,
balanced depth above 64), and WOTS+C grind exhaustion, which propagates up from wots_c_sign. Also when implementations
may treat signing as infallible.

- Location: `SHRINCS.md` lines 3343-3356 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 3343 and
  the next heading (`## Computation Faults`) is at line 3357. The task's diff mapping gave 3343-3366, but lines
  3357-3366 are a separate, new section, recorded as `SPC-computation-faults`. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 3228-3240): `ContextTooLong` is added as a failure, and depth zero is added to the
  `InvalidFxmssStructure` conditions. Both match the R1 algorithms.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
