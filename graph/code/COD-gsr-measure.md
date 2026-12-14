---
id: "COD-gsr-measure"
type: "code-location"
title: "Variant measurement under the BIP 440 budget (shrincs-gsr)"
summary: "Assembles every verifier variant, evaluates a one-input, one-output spend through a small C++ tool that runs Core's script checks under the BIP 440 varops budget, and writes sizes, varops and timings to results files."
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
    path: "gsr/measure.py"
    lines: "1-293"
    symbol: "measure"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/measure.py#L1-L293"
  - pin: "PIN-R0-impl-gsr"
    path: "gsr/tools/txeval.cpp"
    lines: "1-81"
    symbol: "main"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/tools/txeval.cpp#L1-L81"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
license: "MIT"
---

# Variant measurement under the BIP 440 budget (shrincs-gsr)

Assembles every verifier variant, evaluates a one-input, one-output spend through a small C++ tool that runs Core's script checks under the BIP 440 varops budget, and writes sizes, varops and timings to results files.

Each valid spend is also checked with a corrupted signature, and each OP_TX variant with the same witness in another transaction.

Location: `gsr/measure.py` lines 1-293; `gsr/tools/txeval.cpp` lines 1-81 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/measure.py` `5ff9a6f4…`, `gsr/tools/txeval.cpp` `e75b1cfa…`. The pin record lists no paths, so the blobs are not in the pins.
