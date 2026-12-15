---
id: "COD-mpc-shrincs-hash"
type: "code-location"
title: "Hash primitives (shrincs crate)"
summary: "SHA-256, the cached pk_seed midstate, the tweak block layout, F and PRF, base-2^b digit extraction, HMAC-SHA-256, and the two padded sk_prf keys for the stateless and stateful randomizers."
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
  - pin: "PIN-R0-impl-mpc"
    path: "shrincs/src/hash.rs"
    lines: "1-121"
    symbol: "sha256; seed_midstate; tweak_block; f; prf; base_2b; hmac_sha256; sf_prf_key; sl_prf_key"
    permalink: "https://github.com/pGerhart/SHRINCS-MPC/blob/431a01456b2376fb9bb0082ba7da2b19af1822e0/shrincs/src/hash.rs"
links:
  - type: "part-of"
    target: "IMP-impl-mpc"
  - type: "implements"
    target: "SPC-hash-and-prf-functions"
license: "MIT"
---

# Hash primitives (shrincs crate)

SHA-256, the cached pk_seed midstate, the tweak block layout, F and PRF, base-2^b digit extraction, HMAC-SHA-256, and the two padded sk_prf keys for the stateless and stateful randomizers.

The explicit midstate and tweak-block helpers mirror the single-compression layout the specification recommends.

Location: `shrincs/src/hash.rs` of `pGerhart/SHRINCS-MPC` at `431a0145` (PIN-R0-impl-mpc; BIP window `0329bb2`). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `shrincs/src/hash.rs` `50c127ec…`. The pin record lists no paths, so the blobs are not in the pins.
