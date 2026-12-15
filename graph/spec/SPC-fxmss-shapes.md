---
id: "SPC-fxmss-shapes"
type: "spec-section"
title: "SHRINCS.md: FXMSS tree shapes"
summary: "The two prescribed FXMSS shapes, unbalanced (UXMSS) and balanced (BXMSS), set by the shape and depth bytes, with depth zero forbidden at R1, and the requirements a custom shape and its leaf-selection function must meet."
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
    lines: "2196-2320"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2196-L2320"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "part-of"
    target: "SPC-fxmss"
  - type: "depends-on"
    target: "SPC-parameters"
  - type: "depends-on"
    target: "SPC-adrs"
license: "MIT"
---

# FXMSS tree shapes

The two prescribed FXMSS shapes, unbalanced (UXMSS) and balanced (BXMSS), set by the shape and depth bytes, with depth
zero forbidden at R1, and the requirements a custom shape and its leaf-selection function must meet.

- Location: `SHRINCS.md` lines 2196-2320 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2196 and
  the next heading ("Algorithms") starts at line 2321. Subsections: `FXMSS_SHAPE_UNBALANCED` (2217),
  `FXMSS_SHAPE_BALANCED` (2248), "Custom Shapes" (2277) and "Caveats" (2309). The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Uses: `FXMSS_HEIGHT` and `BXMSS_MAX_DEPTH` from the stateful parameters, and the `SF_WOTS_C_PRF` address type, which
  carries the shape and depth bytes for domain separation.
- Changed since R0 (R0 lines 2146-2241, recorded there as a heading only): both prescribed shapes now state that depth
  must not be zero. "Custom Shapes" now lists the requirements: a fixed leaf set of at most 2^64 nodes that excludes
  the root, a complete binary internal structure, a bijective leaf-selection function fixed at key generation, and a
  distinct shape byte.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
