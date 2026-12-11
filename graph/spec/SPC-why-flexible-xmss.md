---
id: "SPC-why-flexible-xmss"
type: "spec-section"
title: "SHRINCS.md: Rationale: why flexible XMSS"
summary: "Why the stateful tree may be balanced or unbalanced: the two shapes suit different uses, and the verifier is agnostic to the shape, so one verification path serves every tree without a shape flag in the public key."
authors: [6456095, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "305-330"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L305-L330"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "the flexible tree it explains"
  - type: "depends-on"
    target: "SPC-fxmss-shapes"
    note: "the shapes it compares"
license: "MIT"
---

# Rationale: why flexible XMSS

Why the stateful tree may be balanced or unbalanced: the two shapes suit different uses, and the verifier is agnostic to the shape, so one verification path serves every tree without a shape flag in the public key.

- Location: `SHRINCS.md` lines 305-330 at R0. The heading is at line 305 and the next heading ("Does FXMSS have a big enough signature budget?", pinned by `SPC-budget`) at line 331. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- It contains a table comparing UXMSS and BXMSS by key-generation speed, budget, signature size and use cases.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
