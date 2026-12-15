---
id: "SPC-stateless-parameters"
type: "spec-section"
title: "SHRINCS.md: Stateless parameters"
summary: "The table of stateless parameters with their FIPS 205 names: n = 16, lg_w = 4, d = 5, h' = 9, a = 13 and k = 10, chosen for a budget of 2^40 signatures."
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
    lines: "409-422"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L409-L422"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
license: "MIT"
---

# Stateless parameters

The table of stateless parameters with their FIPS 205 names: n = 16, lg_w = 4, d = 5, h' = 9, a = 13 and k = 10,
chosen for a budget of 2^40 signatures.

- Location: `SHRINCS.md` lines 409-422 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 409 and the
  next section ("Derived Constants") starts at line 423. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- It is the second half of the Parameters section (`SPC-parameters`, heading at line 395), after Stateful Parameters
  at line 399.
- Changed since R0 (lines 393-406): none. The table and its values are identical; only the position moved, by 16
  lines, because of text added earlier in the document.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
