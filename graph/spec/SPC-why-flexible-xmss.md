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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "323-348"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L323-L348"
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

Why the stateful tree may be balanced or unbalanced: the two shapes suit different uses, and the verifier is agnostic
to the shape, so one verification path serves every tree without a shape flag in the public key.

- Location: `SHRINCS.md` lines 323-348 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 323 and the
  next heading ("Does FXMSS have a big enough signature budget?", pinned by `SPC-budget`) is at line 349. The extent
  was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- It contains a table comparing UXMSS and BXMSS by key-generation speed, budget, signature size and use cases.
- Changed since R0 (lines 305-330): none.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
