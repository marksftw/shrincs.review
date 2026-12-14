---
id: "SPC-derived-constants"
type: "spec-section"
title: "SHRINCS.md: Derived constants"
summary: "Constants computed from the parameters with their formulas: WOTS+C and WOTS-TW chain counts and sizes, the constant sum, signature sizes for both paths, and the digest field sizes, with FIPS 205 names where they exist."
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
    lines: "423-462"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L423-L462"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-parameters"
    note: "the stateful parameters the formulas use"
  - type: "depends-on"
    target: "SPC-stateless-parameters"
    note: "the stateless parameters the formulas use"
  - type: "depends-on"
    target: "SPC-value-types"
    note: "formulas use ceildiv and exact integer arithmetic"
license: "MIT"
---

# Derived constants

Constants computed from the parameters with their formulas: WOTS+C and WOTS-TW chain counts and sizes, the constant
sum, signature sizes for both paths, and the digest field sizes, with FIPS 205 names where they exist.

- Location: `SHRINCS.md` lines 423-462 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading
  `### Derived Constants` is at line 423 and the next section (`### Key Generation Inputs`) at line 463. Subsections:
  Stateful Constants (428) and Stateless Constants (439). The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 407-446): none.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
