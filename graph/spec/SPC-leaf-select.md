---
id: "SPC-leaf-select"
type: "spec-section"
title: "SHRINCS.md: Stateful leaf selection"
summary: "shrincs_sf_leaf_select: maps the state counter to the next WOTS+C leaf (index and height) for an unbalanced or balanced structure, returning None for no counter or an exhausted one. A depth-zero structure fails its entry assertion; keygen and signing reject it first."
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
    lines: "3090-3138"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L3090-L3138"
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

shrincs_sf_leaf_select: maps the state counter to the next WOTS+C leaf (index and height) for an unbalanced or
balanced structure, returning None for no counter or an exhausted one. A depth-zero structure fails its entry
assertion; keygen and signing reject it first.

- Location: `SHRINCS.md` lines 3090-3138 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 3090 and
  the next heading (`shrincs_sign`) is at line 3139. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- It is one of the algorithms in the range pinned by `SPC-shrincs-algorithms`.
- Changed since R0 (lines 2983-3034): R0 returned `None` for a depth-zero tree, so such a key signed only statelessly.
  R1 removes that branch, adds `assert tree_depth != 0`, and states that `shrincs_keygen` and `shrincs_sign` reject
  depth zero outright (`InvalidFxmssStructure`).
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
