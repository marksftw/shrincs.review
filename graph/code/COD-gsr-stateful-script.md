---
id: "COD-gsr-stateful-script"
type: "code-location"
title: "Stateful SHRINCS leaf for a balanced FXMSS key, as a GSR build source (shrincs-gsr)"
summary: "Parameterised GSR build source for the stateful leaf of a balanced FXMSS key with the OP_TX message: key, context prefix, selector and depth fix the signature length, indicator byte and level count."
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
    path: "gsr/stateful.gsr"
    lines: "1-124"
    symbol: "stateful.gsr"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/stateful.gsr#L1-L124"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
license: "MIT"
---

# Stateful SHRINCS leaf for a balanced FXMSS key, as a GSR build source (shrincs-gsr)

Parameterised GSR build source for the stateful leaf of a balanced FXMSS key with the OP_TX message: key, context prefix, selector and depth fix the signature length, indicator byte and level count.

The differential tests expand it with the external gsr tool and check it against what verifiers.stage3_balanced emits.

Location: `gsr/stateful.gsr` lines 1-124 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/stateful.gsr` `ce0f6785…`. The pin record lists no paths, so the blobs are not in the pins.
