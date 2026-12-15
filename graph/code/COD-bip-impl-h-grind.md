---
id: "COD-bip-impl-h-grind"
type: "code-location"
title: "Reference grinding hash (H_grind)"
summary: "The tweakable hash used for WOTS+C grinding: SHA-256 over the padded public seed, the first 10 bytes of the grinding address, the digest, padding and the counter, truncated to 16 bytes."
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
    lines: "463-478"
    symbol: "H_grind"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L463-L478"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-h-grind"
license: "MIT"
---

# Reference grinding hash (H_grind)

The tweakable hash used for WOTS+C grinding: SHA-256 over the padded public seed, the first 10 bytes of the grinding address, the digest, padding and the counter, truncated to 16 bytes.

Uses 8 zero bytes before the counter, as in SHRINCS.md at R0 (the pinned analysis describes 4; see COV-LSE-000075).

Location: `impl/shrincs.py` lines 463-478 at R0 (`H_grind`). Described in our own words; no code is copied.
