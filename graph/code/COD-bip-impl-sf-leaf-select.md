---
id: "COD-bip-impl-sf-leaf-select"
type: "code-location"
title: "Reference stateful leaf selection (shrincs_sf_leaf_select)"
summary: "Maps a state counter and FXMSS structure to the next WOTS+C leaf position, or to none when the counter is absent, the tree has depth zero, or the counter is past the last leaf."
authors: [3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip-impl"
    path: "impl/shrincs.py"
    blob: "2f5dc84e68deebd63dfca5cc67be5ac59e134b45"
    lines: "1684-1728"
    symbol: "shrincs_sf_leaf_select"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1684-L1728"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-leaf-select"
license: "MIT"
---

# Reference stateful leaf selection (shrincs_sf_leaf_select)

Maps a state counter and FXMSS structure to the next WOTS+C leaf position, or to none when the counter is absent, the tree has depth zero, or the counter is past the last leaf.

For UXMSS, counters below the depth select index 1 at increasing depth and the final counter selects index 0 at the bottom; for BXMSS, counter `c` selects leaf `c` at the bottom layer.

Location: `impl/shrincs.py` lines 1684-1728 at R0 (`shrincs_sf_leaf_select`). Described in our own words; no code is copied.
