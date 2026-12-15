---
id: "COD-gsr-asm"
type: "code-location"
title: "Tapleaf 0xC2 script assembler with static macros (shrincs-gsr)"
summary: "A small text assembler that turns whitespace-separated opcodes, decimal numbers and hex pushes into Tapleaf 0xC2 script, with named macros that can be referenced or inlined and a size report per macro."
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
    path: "gsr/asm.py"
    lines: "1-171"
    symbol: "Program"
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/blob/83ec6cc7f2028736796c44b8cb67019930792ebb/gsr/asm.py#L1-L171"
links:
  - type: "part-of"
    target: "IMP-impl-gsr"
license: "MIT"
---

# Tapleaf 0xC2 script assembler with static macros (shrincs-gsr)

A small text assembler that turns whitespace-separated opcodes, decimal numbers and hex pushes into Tapleaf 0xC2 script, with named macros that can be referenced or inlined and a size report per macro.

Every verifier in the repository is written for this assembler; the macros only shorten the committed script, and the inline form executes identically.

Location: `gsr/asm.py` lines 1-171 of `bitcoin-gsr/shrincs-gsr` at `83ec6cc7` (PIN-R0-impl-gsr; BIP window `4cd63a6`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments, docstrings and declarations; correctness is not reviewed. Blobs checked against the repository tree: `gsr/asm.py` `e00e8256…`. The pin record lists no paths, so the blobs are not in the pins.
