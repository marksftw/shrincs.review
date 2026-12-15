---
id: "COD-bip-impl-slh-dsa"
type: "code-location"
title: "Reference SLH-DSA signing and verification"
summary: "The stateless component: applies the FIPS 205 context wrapper, derives the randomizer, splits the digest into FORS digest, tree and leaf index, and signs or verifies FORS plus the hypertree."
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
    lines: "1534-1628"
    symbol: "slh_dsa_sign; slh_dsa_verify"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1534-L1628"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-slh-dsa"
license: "MIT"
---

# Reference SLH-DSA signing and verification

The stateless component: applies the FIPS 205 context wrapper, derives the randomizer, splits the digest into FORS digest, tree and leaf index, and signs or verifies FORS plus the hypertree.

Matches FIPS 205 Algorithms 22 and 24, with the caller supplying the optional randomness; verification first checks the exact 5776-byte length.

Location: `impl/shrincs.py` lines 1534-1628 at R0 (`slh_dsa_sign; slh_dsa_verify`). Described in our own words; no code is copied.
