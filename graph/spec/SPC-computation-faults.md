---
id: "SPC-computation-faults"
type: "spec-section"
title: "SHRINCS.md: Computation faults"
summary: "New at R1. A fault during stateless signing can make a hypertree WOTS-TW key sign two values and enable forgeries that verification does not catch, even with random opt_rand. Implementations on fault-prone hardware MUST use countermeasures. Stateful-path faults are less likely to enable forgeries."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "3357-3366"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L3357-L3366"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-hypertree"
  - type: "depends-on"
    target: "SPC-wots-tw"
license: "MIT"
---

# Computation faults

New at R1. A fault during stateless signing can make a hypertree WOTS-TW key sign two values and enable forgeries that
verification does not catch, even with random opt_rand. Implementations on fault-prone hardware MUST use
countermeasures. Stateful-path faults are less likely to enable forgeries.

- Location: `SHRINCS.md` lines 3357-3366 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 3357 and
  the next heading (`## Reference Implementation`) is at line 3367. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- New at R1: R0 had no such section. The heading follows On Signing Fallibility (`SPC-signing-fallibility`).
- The countermeasures it names are computing intermediate XMSS roots twice and comparing the results, or comparing
  them against cached copies. Two footnotes (`grafting`, `sphincs-faults`) point to the fault-attack literature.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
