---
id: "COD-bip-impl-shrincs-verify"
type: "code-location"
title: "Reference composite verification (shrincs_verify)"
summary: "Dispatches on the indicator byte: the stateless value goes to SLH-DSA verification against sl_root; other values parse a stateful signature, range- and length-check it, and recompute sf_root."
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
    lines: "1822-1907"
    symbol: "shrincs_verify"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1822-L1907"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Reference composite verification (shrincs_verify)

Dispatches on the indicator byte: the stateless value goes to SLH-DSA verification against sl_root; other values parse a stateful signature, range- and length-check it, and recompute sf_root.

On the stateful path it reads the randomizer and a leaf index whose width depends on the depth, rejects indexes too large for shallow leaves and wrong lengths, rebuilds the bound message and digest, and compares the recomputed FXMSS root with `sf_root`.

Location: `impl/shrincs.py` lines 1822-1907 at R0 (`shrincs_verify`). Described in our own words; no code is copied.
