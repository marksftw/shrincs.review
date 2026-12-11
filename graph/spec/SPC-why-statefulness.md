---
id: "SPC-why-statefulness"
type: "spec-section"
title: "SHRINCS.md: Rationale: why statefulness"
summary: "Why a stateful path is offered despite its management burden: smaller signatures and a lower maximum verification cost than the stateless path, with the ratios given as templated constants."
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
    lines: "285-295"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L285-L295"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-performance"
    note: "the size and verification figures it quotes"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "the stateful component it motivates"
license: "MIT"
---

# Rationale: why statefulness

Why a stateful path is offered despite its management burden: smaller signatures and a lower maximum verification cost than the stateless path, with the ratios given as templated constants.

- Location: `SHRINCS.md` lines 285-295 at R0. The heading is at line 285 and the next heading ("Isn't statefulness unsafe?", pinned by `SPC-statefulness-safety`) at line 296. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
