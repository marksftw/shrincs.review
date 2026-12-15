---
id: "COD-bip-impl-shrincs-keygen"
type: "code-location"
title: "Reference key generation (shrincs_keygen)"
summary: "Validates the FXMSS structure, splits the 48-byte seed into sk_seed, sk_prf and pk_seed, computes the stateless and stateful roots, and returns the 82-byte secret key and 48-byte public key."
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
    lines: "1630-1670"
    symbol: "shrincs_keygen"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1630-L1670"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-shrincs-keys"
license: "MIT"
---

# Reference key generation (shrincs_keygen)

Validates the FXMSS structure, splits the 48-byte seed into sk_seed, sk_prf and pk_seed, computes the stateless and stateful roots, and returns the 82-byte secret key and 48-byte public key.

Rejects unknown shapes and balanced depths above 64, then derives `sl_root` from the top XMSS layer and `sf_root` from the FXMSS tree for the given shape and depth. The returned secret key stores the structure bytes and both roots; it holds no state counter.

Location: `impl/shrincs.py` lines 1630-1670 at R0 (`shrincs_keygen`). Described in our own words; no code is copied.
