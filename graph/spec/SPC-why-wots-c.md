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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "276-286"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L276-L286"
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

Why the stateful path uses WOTS+C instead of SLH-DSA's WOTS-TW: smaller signatures and cheaper verification, at the
cost of extra code, since stateful signatures need no SLH-DSA compatibility.

- Location: `SHRINCS.md` lines 276-286 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 276 and the
  next heading ("Why combine stateful and stateless signatures?") is at line 287. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- It cites the WOTS+C paper and quotes the templated constant for the size increase WOTS-TW would cause.
- Changed since R0 (lines 274-284): none.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
