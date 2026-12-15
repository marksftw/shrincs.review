---
id: "COD-bip-impl-message-digests"
type: "code-location"
title: "Reference message digests and stateful randomizer"
summary: "The stateless digest (FIPS 205 H_msg via one MGF1-SHA-256 block), the stateful digest that binds the leaf height and index in both hashes, and the stateful randomizer keyed by sk_prf padded with 0xFF."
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
    lines: "498-586"
    symbol: "H_msg_sl; H_msg_sf; PRF_msg_sf"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L498-L586"
links:
  - type: "part-of"
    target: "IMP-bip-impl"
  - type: "implements"
    target: "SPC-message-digests"
license: "MIT"
---

# Reference message digests and stateful randomizer

The stateless digest (FIPS 205 H_msg via one MGF1-SHA-256 block), the stateful digest that binds the leaf height and index in both hashes, and the stateful randomizer keyed by sk_prf padded with 0xFF.

These functions decide which FORS key, hypertree leaf or WOTS+C digits a signature uses, and separate the two paths by key padding and leaf binding.

Location: `impl/shrincs.py` lines 498-586 at R0 (`H_msg_sl; H_msg_sf; PRF_msg_sf`). Described in our own words; no code is copied.
