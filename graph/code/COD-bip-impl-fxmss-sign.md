---
id: "COD-bip-impl-fxmss-sign"
type: "code-location"
title: "Reference FXMSS signing (fxmss_sign)"
summary: "Produces a WOTS+C signature at the selected leaf and appends one sibling node per level up to the root, checking that the leaf position is valid for the tree shape."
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
    lines: "1212-1263"
    symbol: "fxmss_sign"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1212-L1263"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-fxmss"
license: "MIT"
---

# Reference FXMSS signing (fxmss_sign)

Produces a WOTS+C signature at the selected leaf and appends one sibling node per level up to the root, checking that the leaf position is valid for the tree shape.

Siblings are computed with the recursive node function at the sibling's height and index, so the output is the WOTS+C part followed by `depth` 16-byte path nodes.

Location: `impl/shrincs.py` lines 1212-1263 at R0 (`fxmss_sign`). Described in our own words; no code is copied.
