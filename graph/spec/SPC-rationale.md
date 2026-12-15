---
id: "SPC-rationale"
type: "spec-section"
title: "SHRINCS.md: Rationale"
summary: "Design rationale in question form: the custom SLH-DSA parameters and budget, a single parameter set, hybrids, category 1, SHA-256, WOTS+C, combining stateful and stateless signing, the safety of statefulness, flexible XMSS, the stateful budget and hardware wallets."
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
    lines: "180-392"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L180-L392"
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

Design rationale in question form: the custom SLH-DSA parameters and budget, a single parameter set, hybrids, category
1, SHA-256, WOTS+C, combining stateful and stateless signing, the safety of statefulness, flexible XMSS, the stateful
budget and hardware wallets.

- Location: `SHRINCS.md` lines 180-392 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 180 and the
  next heading (`## Specification`) is at line 393. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- It has thirteen `###` subsections, from line 182 (standardized parameter sets) to line 378 (hardware wallets).
- Changed since R0 (lines 178-376): "Why statefulness?" became "Why combine stateful and stateless signatures?" (287),
  adding the seed-recovery and single-key arguments (`SPC-why-statefulness`). The budget example was reworded, and
  "SHA256" is spelled "SHA-256" throughout. The security-level claims are unchanged.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
