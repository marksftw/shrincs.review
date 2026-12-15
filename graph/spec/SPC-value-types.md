---
id: "SPC-value-types"
type: "spec-section"
title: "SHRINCS.md: Value types and encodings"
summary: "The size notation used in function signatures (Bytes, UInt, Array, Result and others), the rule that entry assertions and output ranges are normative, and the start of Utilities: integer operators, ceildiv, to_bytes, from_bytes and big-endian serialization."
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
    lines: "482-560"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L482-L560"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
license: "MIT"
---

# Value types and encodings

The size notation used in function signatures (Bytes, UInt, Array, Result and others), the rule that entry assertions
and output ranges are normative, and the start of Utilities: integer operators, ceildiv, to_bytes, from_bytes and
big-endian serialization.

- Location: `SHRINCS.md` lines 482-560 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). It covers `### Value Types`
  (482-519) and the opening of `### Utilities` (520-560); Utilities continues in the subsections pinned by
  `SPC-base-2b` (561-630). The extent was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on
  2026-12-11.
- Changed since R0 (lines 466-537): a new paragraph makes entry assertions normative preconditions, as binding as the
  annotated types, and makes stated output ranges normative too. It also states that inputs to `shrincs_keygen`,
  `shrincs_sign` and `shrincs_verify` that meet their annotated types never trip an entry assertion, so
  implementations need not check them at run time. `ContextTooLong` joins the field-less errors, and `ceildiv`,
  `replicate` and `zeros` gain explicit input ranges.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
