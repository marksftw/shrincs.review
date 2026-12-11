---
id: "SPC-leaf-select"
type: "spec-section"
title: "SHRINCS.md: Stateful leaf selection"
summary: "shrincs_sf_leaf_select: maps the state counter to the next WOTS+C leaf (index and height) for an unbalanced or balanced structure, returning None for no counter, a depth-zero tree or an exhausted counter."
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
    lines: "2983-3034"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2983-L3034"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-fxmss-shapes"
    note: "the unbalanced and balanced leaf layouts it enumerates"
  - type: "depends-on"
    target: "SPC-parameters"
    note: "FXMSS_HEIGHT, BXMSS_MAX_DEPTH and FXMSS_INDEX_BITS"
license: "MIT"
---

# Stateful leaf selection

shrincs_sf_leaf_select: maps the state counter to the next WOTS+C leaf (index and height) for an unbalanced or balanced structure, returning None for no counter, a depth-zero tree or an exhausted counter.

- Location: `SHRINCS.md` lines 2983-3034 at R0. The heading is at line 2983 and the next heading (`shrincs_sign`) at line 3035. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- It is one of the algorithms in the range pinned by `SPC-shrincs-algorithms`.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
