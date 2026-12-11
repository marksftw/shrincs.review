---
id: "SPC-why-wots-c"
type: "spec-section"
title: "SHRINCS.md: Rationale: why WOTS+C"
summary: "Why the stateful path uses WOTS+C instead of SLH-DSA's WOTS-TW: smaller signatures and cheaper verification, at the cost of extra code, since stateful signatures need no SLH-DSA compatibility."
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
    lines: "274-284"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L274-L284"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-c"
    note: "the scheme it chooses"
  - type: "depends-on"
    target: "SPC-wots-tw"
    note: "the alternative it compares against"
license: "MIT"
---

# Rationale: why WOTS+C

Why the stateful path uses WOTS+C instead of SLH-DSA's WOTS-TW: smaller signatures and cheaper verification, at the cost of extra code, since stateful signatures need no SLH-DSA compatibility.

- Location: `SHRINCS.md` lines 274-284 at R0. The heading is at line 274 and the next heading ("Why statefulness?") at line 285. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- It cites the WOTS+C paper and quotes the templated constant for the size increase WOTS-TW would cause.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
