---
id: "COD-bip-impl-shrincs-sign"
type: "code-location"
title: "Reference composite signing (shrincs_sign)"
summary: "Signs a message with a context, choosing the stateless path when no usable counter is given and otherwise the stateful leaf the counter selects; binds each path to the other path's root."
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
    lines: "1730-1820"
    symbol: "shrincs_sign"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1730-L1820"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Reference composite signing (shrincs_sign)

Signs a message with a context, choosing the stateless path when no usable counter is given and otherwise the stateful leaf the counter selects; binds each path to the other path's root.

Parses the secret key, re-checks the structure, asks leaf selection for a position, and either prefixes the stateless indicator to an SLH-DSA signature over `sf_root || message`, or builds the bound message with `sl_root`, derives the randomizer, hashes with `H_msg_sf` and signs with FXMSS, encoding the leaf height, randomizer and index.

Location: `impl/shrincs.py` lines 1730-1820 at R0 (`shrincs_sign`). Described in our own words; no code is copied.
