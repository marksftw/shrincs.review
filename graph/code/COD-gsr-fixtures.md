---
id: "COD-gsr-fixtures"
type: "code-location"
title: "Deterministic keys, signatures and spends from the vendored reference (shrincs-gsr)"
summary: "Builds deterministic SHRINCS keys and signatures with the vendored reference implementation, picks state counters for a wanted leaf depth, and assembles taproot spends and OP_TX messages for the verifiers."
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
    path: "gsr/fixtures.py"
    lines: "1-122"
    symbol: "sign"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/fixtures.py#L1-L122"
  - pin: "PIN-R0-impl-gsr"
    path: "impl/shrincs.py"
    lines: "1-1610"
    symbol: "shrincs_sign"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/impl/shrincs.py#L1-L1610"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
license: "MIT"
---

# Deterministic keys, signatures and spends from the vendored reference (shrincs-gsr)

Builds deterministic SHRINCS keys and signatures with the vendored reference implementation, picks state counters for a wanted leaf depth, and assembles taproot spends and OP_TX messages for the verifiers.

impl/shrincs.py is the SHRINCS reference at BIP window 4cd63a6, stated by the repository to be unchanged (blob dbc96180, which differs from the R0 reference blob 2f5dc84e).

Location: `gsr/fixtures.py` lines 1-122; `impl/shrincs.py` lines 1-1610 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/fixtures.py` `b818ed50…`, `impl/shrincs.py` `dbc96180…`. The pin record lists no paths, so the blobs are not in the pins.
