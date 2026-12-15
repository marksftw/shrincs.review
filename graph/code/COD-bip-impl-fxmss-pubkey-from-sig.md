---
id: "COD-bip-impl-fxmss-pubkey-from-sig"
type: "code-location"
title: "Reference FXMSS verification walk (fxmss_pubkey_from_sig)"
summary: "Recovers the WOTS+C public key from a stateful signature and walks the authentication path to the FXMSS root, ordering children by the leaf index bits; independent of tree shape."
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
    lines: "1265-1319"
    symbol: "fxmss_pubkey_from_sig"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1265-L1319"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-fxmss"
license: "MIT"
---

# Reference FXMSS verification walk (fxmss_pubkey_from_sig)

Recovers the WOTS+C public key from a stateful signature and walks the authentication path to the FXMSS root, ordering children by the leaf index bits; independent of tree shape.

Asserts the path length matches the leaf depth and the index fits the depth, then hashes each parent under an address with its own height and index.

Location: `impl/shrincs.py` lines 1265-1319 at R0 (`fxmss_pubkey_from_sig`). Described in our own words; no code is copied.
