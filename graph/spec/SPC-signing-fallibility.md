---
id: "SPC-signing-fallibility"
type: "spec-section"
title: "SHRINCS.md: On signing fallibility"
summary: "The two ways signing can fail, an unsupported structure and WOTS+C grind exhaustion, how the grind error propagates up to shrincs_sign, and when implementations may treat signing as infallible."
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
    lines: "3228-3240"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L3228-L3240"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-c"
    note: "the grind whose exhaustion it discusses"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "propagates the error through fxmss_sign"
  - type: "depends-on"
    target: "SPC-shrincs-algorithms"
    note: "the shrincs_sign error returns it describes"
license: "MIT"
---

# On signing fallibility

The two ways signing can fail, an unsupported structure and WOTS+C grind exhaustion, how the grind error propagates up to shrincs_sign, and when implementations may treat signing as infallible.

- Location: `SHRINCS.md` lines 3228-3240 at R0 (confirmed). The heading `## On Signing Fallibility` is at line 3228 and the next heading (`## Reference Implementation`) at line 3241. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
