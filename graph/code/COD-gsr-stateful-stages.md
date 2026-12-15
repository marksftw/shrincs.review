---
id: "COD-gsr-stateful-stages"
type: "code-location"
title: "Staged stateful verifier builders: WOTS+C, FXMSS and stateful SHRINCS (shrincs-gsr)"
summary: "Builders for stages 1 to 3: a lone WOTS+C verifier, a depth-8 FXMSS verifier, a general stateful SHRINCS verifier up to a maximum depth, and a balanced-tree variant with constant indicator and length."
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
    path: "gsr/verifiers.py"
    lines: "116-145"
    symbol: "stage1"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L116-L145"
  - pin: "PIN-R0-impl-gsr"
    path: "gsr/verifiers.py"
    lines: "154-225"
    symbol: "stage3_balanced"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L154-L225"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
license: "MIT"
---

# Staged stateful verifier builders: WOTS+C, FXMSS and stateful SHRINCS (shrincs-gsr)

Builders for stages 1 to 3: a lone WOTS+C verifier, a depth-8 FXMSS verifier, a general stateful SHRINCS verifier up to a maximum depth, and a balanced-tree variant with constant indicator and length.

stage3_balanced with the OP_TX message is the program that stateful.gsr describes.

Location: `gsr/verifiers.py` lines 116-145; `gsr/verifiers.py` lines 154-225 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/verifiers.py` `e2cda669…`. The pin record lists no paths, so the blobs are not in the pins.
