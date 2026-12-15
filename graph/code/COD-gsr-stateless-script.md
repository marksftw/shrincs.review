---
id: "COD-gsr-stateless-script"
type: "code-location"
title: "Stateless SHRINCS leaf as a GSR build source (shrincs-gsr)"
summary: "Parameterised GSR build source for the stateless leaf with the OP_TX message: from the key, the context prefix (binding sf_root) and the selector it recovers the hypertree root and compares it with sl_root."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-gsr"
    path: "gsr/stateless.gsr"
    lines: "1-174"
    symbol: "stateless.gsr"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/stateless.gsr#L1-L174"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
license: "MIT"
---

# Stateless SHRINCS leaf as a GSR build source (shrincs-gsr)

Parameterised GSR build source for the stateless leaf with the OP_TX message: from the key, the context prefix (binding sf_root) and the selector it recovers the hypertree root and compares it with sl_root.

The differential tests check it against what verifiers.stage4 emits.

Location: `gsr/stateless.gsr` lines 1-174 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/stateless.gsr` `295a5e78…`. The pin record lists no paths, so the blobs are not in the pins.
