---
id: "COD-gsr-stateful-macros"
type: "code-location"
title: "WOTS+C chain and FXMSS level macros (shrincs-gsr)"
summary: "Script macros for the stateful verifiers: one WOTS+C chain-hash step, recovery of one chain tip from its signature chunk and ADRS, the WOTS+C public-key compression, and one FXMSS Merkle level in the stateful ADRS layout."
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
    lines: "77-115"
    symbol: "stateful_macros"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L77-L115"
  - pin: "PIN-R0-impl-gsr"
    path: "gsr/verifiers.py"
    lines: "101-115"
    symbol: "wots_c_pk"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L101-L115"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
  - type: "implements"
    target: "SPC-wots-c"
  - type: "implements"
    target: "SPC-h-grind"
license: "MIT"
---

# WOTS+C chain and FXMSS level macros (shrincs-gsr)

Script macros for the stateful verifiers: one WOTS+C chain-hash step, recovery of one chain tip from its signature chunk and ADRS, the WOTS+C public-key compression, and one FXMSS Merkle level in the stateful ADRS layout.

Hash inputs are built from the 86-byte prefix pk_seed || 0^48 || ADRS, with changing parts kept as numbers so that address arithmetic never depends on the bytes of pk_seed.

Location: `gsr/verifiers.py` lines 77-115; `gsr/verifiers.py` lines 101-115 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/verifiers.py` `e2cda669…`. The pin record lists no paths, so the blobs are not in the pins.
