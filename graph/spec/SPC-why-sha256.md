---
id: "SPC-why-sha256"
type: "spec-section"
title: "SHRINCS.md: Rationale: why SHA-256"
summary: "Why SHA-256 is the only hash: it is already in Bitcoin's consensus rules, so no new hash function is added to validation, and existing code and hardware acceleration can be reused."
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
    lines: "271-275"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L271-L275"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-hash-and-prf-functions"
    note: "the functions it justifies building on SHA-256"
license: "MIT"
---

# Rationale: why SHA-256

Why SHA-256 is the only hash: it is already in Bitcoin's consensus rules, so no new hash function is added to
validation, and existing code and hardware acceleration can be reused.

- Location: `SHRINCS.md` lines 271-275 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 271 and the
  next heading ("Why use WOTS+C in the stateful path?") is at line 276. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 269-273): spelling only ("SHA256" to "SHA-256", in the heading and the first sentence).
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
