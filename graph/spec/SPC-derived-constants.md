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
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "407-446"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L407-L446"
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

Constants computed from the parameters with their formulas: WOTS+C and WOTS-TW chain counts and sizes, the constant sum, signature sizes for both paths, and the digest field sizes, with FIPS 205 names where they exist.

- Location: `SHRINCS.md` lines 407-446 at R0 (confirmed). The heading `### Derived Constants` is at line 407 and the next section (`### Key Generation Inputs`) at line 447. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
