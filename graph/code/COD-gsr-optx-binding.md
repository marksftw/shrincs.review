---
id: "COD-gsr-optx-binding"
type: "code-location"
title: "Context and OP_TX message binding (shrincs-gsr)"
summary: "Fixes the context to bitcoin-tx and, in stage 5, rebuilds the signed 32-byte message in script as SHA-256 of transaction fields collated by an OP_TX selector, instead of taking it from the witness."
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
    lines: "37-45"
    symbol: "OPTX_SELECTOR"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L37-L45"
  - pin: "PIN-R0-impl-gsr"
    path: "gsr/verifiers.py"
    lines: "146-153"
    symbol: "message_tokens"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/verifiers.py#L146-L153"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
  - type: "implements"
    target: "SPC-contexts"
license: "MIT"
---

# Context and OP_TX message binding (shrincs-gsr)

Fixes the context to bitcoin-tx and, in stage 5, rebuilds the signed 32-byte message in script as SHA-256 of transaction fields collated by an OP_TX selector, instead of taking it from the witness.

The selector collates version, locktime, counts, all inputs and outputs, the input index, annex and tapleaf hash; this binding is GSR-specific and differs from the 0xC2 leaf-version draft.

Location: `gsr/verifiers.py` lines 37-45; `gsr/verifiers.py` lines 146-153 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/verifiers.py` `e2cda669…`. The pin record lists no paths, so the blobs are not in the pins.
