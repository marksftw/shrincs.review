---
id: "SPC-rationale"
type: "spec-section"
title: "SHRINCS.md: Rationale"
summary: "Design rationale in question form: the custom SLH-DSA parameters and budget, a single parameter set, hybrids, category 1, SHA-256, WOTS+C, statefulness and its risks, flexible XMSS, the stateful budget and hardware wallets."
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
    lines: "178-376"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L178-L376"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-parameters"
    note: "argues for the parameter values defined there"
  - type: "depends-on"
    target: "SPC-performance"
    note: "quotes the size and compression figures computed there"
license: "MIT"
---

# Rationale

Design rationale in question form: the custom SLH-DSA parameters and budget, a single parameter set, hybrids, category 1, SHA-256, WOTS+C, statefulness and its risks, flexible XMSS, the stateful budget and hardware wallets.

- Location: `SHRINCS.md` lines 178-376 at R0 (confirmed). The heading `## Rationale` is at line 178 and the next heading of equal level (`## Specification`) is at line 377. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- It has thirteen `###` subsections, from line 180 (standardized parameter sets) to line 362 (hardware wallets).
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
