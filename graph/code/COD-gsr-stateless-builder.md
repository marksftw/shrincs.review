---
id: "COD-gsr-stateless-builder"
type: "code-location"
title: "Stateless SHRINCS verifier builder: WOTS-TW, XMSS, FORS and hypertree macros (shrincs-gsr)"
summary: "Macros and the stage-4 builder for the stateless fallback: WOTS-TW digit and checksum handling, chain recovery, one XMSS or FORS Merkle level in the stateless ADRS layout, a full FORS tree, and one hypertree layer."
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
    lines: "226-296"
    symbol: "stateless_macros"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L226-L296"
  - pin: "PIN-R0-impl-gsr"
    path: "gsr/verifiers.py"
    lines: "275-296"
    symbol: "stage4"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L275-L296"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
  - type: "implements"
    target: "SPC-wots-tw"
  - type: "implements"
    target: "SPC-xmss"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-hypertree"
license: "MIT"
---

# Stateless SHRINCS verifier builder: WOTS-TW, XMSS, FORS and hypertree macros (shrincs-gsr)

Macros and the stage-4 builder for the stateless fallback: WOTS-TW digit and checksum handling, chain recovery, one XMSS or FORS Merkle level in the stateless ADRS layout, a full FORS tree, and one hypertree layer.

The stage-4 verifier accepts only the 5,777-byte stateless signature; with the OP_TX message it computes the program in stateless.gsr.

Location: `gsr/verifiers.py` lines 226-296; `gsr/verifiers.py` lines 275-296 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/verifiers.py` `e2cda669…`. The pin record lists no paths, so the blobs are not in the pins.
