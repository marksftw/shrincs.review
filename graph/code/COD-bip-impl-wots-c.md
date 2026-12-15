---
id: "COD-bip-impl-wots-c"
type: "code-location"
title: "Reference WOTS+C functions"
summary: "The WOTS+C digest map, counter grinding, signing and public-key recovery: digests are ground with a 16-bit counter until their 32 four-bit digits sum to 240, then chains are walked to those digits."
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
    lines: "799-972"
    symbol: "wots_c_map_digest; wots_c_grind_to_constant_sum; wots_c_sign; wots_c_pubkey_from_sig"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L799-L972"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-wots-c"
license: "MIT"
---

# Reference WOTS+C functions

The WOTS+C digest map, counter grinding, signing and public-key recovery: digests are ground with a 16-bit counter until their 32 four-bit digits sum to 240, then chains are walked to those digits.

Grinding returns the smallest valid counter; verification accepts any counter that maps to a constant-sum set and completes each chain to its top before compressing the tips.

Location: `impl/shrincs.py` lines 799-972 at R0 (`wots_c_map_digest; wots_c_grind_to_constant_sum; wots_c_sign; wots_c_pubkey_from_sig`). Described in our own words; no code is copied.
