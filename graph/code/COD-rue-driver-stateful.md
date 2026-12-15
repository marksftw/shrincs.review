---
id: "COD-rue-driver-stateful"
type: "code-location"
title: "Stateful path (rue-shrincs driver)"
summary: "The driver's stateful path: WOTS+C leaves in a balanced or unbalanced FXMSS tree, for signing and verification."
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
  - pin: "PIN-R0-impl-rue"
    path: "driver/src/stateful.rs"
    lines: "1-229"
    symbol: "wots_c_map_digest; wots_c_pubkey; wots_c_sign; fxmss_node; fxmss_sign; fxmss_pubkey_from_sig; climb_fxmss"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/stateful.rs#L1-L229"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-wots-c"
license: "MIT"
---

# Stateful path (rue-shrincs driver)

The driver's stateful path: WOTS+C leaves in a balanced or unbalanced FXMSS tree, for signing and verification.

Location: `driver/src/stateful.rs` lines 1-229 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `driver/src/stateful.rs` `77d588cd…`. The pin record lists no paths, so the blobs are not in the pins.
