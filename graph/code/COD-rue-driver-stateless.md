---
id: "COD-rue-driver-stateless"
type: "code-location"
title: "Stateless path (rue-shrincs driver)"
summary: "The driver's stateless path: WOTS-TW, XMSS, the hypertree, FORS and SLH-DSA, building each touched tree once bottom-up and reading authentication paths and roots from its levels."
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
    path: "driver/src/stateless.rs"
    lines: "1-416"
    symbol: "stateless path"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/stateless.rs#L1-L416"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-hypertree"
license: "MIT"
---

# Stateless path (rue-shrincs driver)

The driver's stateless path: WOTS-TW, XMSS, the hypertree, FORS and SLH-DSA, building each touched tree once bottom-up and reading authentication paths and roots from its levels.

The module comment contrasts this with the reference, which recomputes subtrees.

Location: `driver/src/stateless.rs` lines 1-416 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `driver/src/stateless.rs` `69b6d615…`. The pin record lists no paths, so the blobs are not in the pins.
