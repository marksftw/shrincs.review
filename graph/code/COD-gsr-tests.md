---
id: "COD-gsr-tests"
type: "code-location"
title: "Differential and regtest tests of the GSR verifiers (shrincs-gsr)"
summary: "Unit tests that each verifier accepts exactly what the reference accepts and that every bad vector fails at its intended check, plus a regtest functional test that funds and spends every variant through mempool and block."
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
    path: "gsr/test_verifiers.py"
    lines: "1-272"
    symbol: "VerifierTest"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/test_verifiers.py#L1-L272"
  - pin: "PIN-R0-impl-gsr"
    path: "gsr/feature_shrincs_regtest.py"
    lines: "1-74"
    symbol: "ShrincsRegtest"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/feature_shrincs_regtest.py#L1-L74"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
license: "MIT"
---

# Differential and regtest tests of the GSR verifiers (shrincs-gsr)

Unit tests that each verifier accepts exactly what the reference accepts and that every bad vector fails at its intended check, plus a regtest functional test that funds and spends every variant through mempool and block.

Stage-5 tests also confirm that a witness for one OP_TX spend fails for another output or transaction.

Location: `gsr/test_verifiers.py` lines 1-272; `gsr/feature_shrincs_regtest.py` lines 1-74 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/test_verifiers.py` `37ebbc00…`, `gsr/feature_shrincs_regtest.py` `ab3e94d3…`. The pin record lists no paths, so the blobs are not in the pins.
