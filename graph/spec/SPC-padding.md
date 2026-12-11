---
id: "SPC-padding"
type: "spec-section"
title: "SHRINCS.md: Padding"
summary: "Why pk_seed is zero-padded to 64 bytes in most hash calls: it fills one SHA-256 block, so its midstate can be computed once and reused."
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
    lines: "460-465"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L460-L465"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
license: "MIT"
---

# Padding

Why pk_seed is zero-padded to 64 bytes in most hash calls: it fills one SHA-256 block, so its midstate can be computed once and reused.

- Location: `SHRINCS.md` lines 460-465 at R0. The heading `#### Padding` is at line 460, inside Key Generation Inputs (447), and the next section (`### Value Types`) is at line 466. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- The wrappers that use and that skip the padding are defined in the section pinned by `SPC-hash-and-prf-functions`.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
