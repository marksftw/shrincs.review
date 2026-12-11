---
id: "SPC-fxmss"
type: "spec-section"
title: "SHRINCS.md: FXMSS: flexible XMSS"
summary: "The stateful Merkle structure whose shape the signer chooses (unbalanced UXMSS or balanced BXMSS); the verifier does not need to know the shape."
authors: [6456095, 3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "2120-2421"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2120-L2421"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-c"
  - type: "depends-on"
    target: "SPC-tweakable-hash"
  - type: "depends-on"
    target: "SPC-adrs"
  - type: "cites"
    target: "SPC-signing-fallibility"
license: "MIT"
---

# FXMSS: flexible XMSS

The stateful Merkle structure whose shape the signer chooses (unbalanced UXMSS or balanced BXMSS); the verifier does not need to know the shape.

- Location: `SHRINCS.md` lines 2120-2421 at R0.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
