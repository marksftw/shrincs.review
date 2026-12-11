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
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "269-273"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L269-L273"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-hash-and-prf-functions"
    note: "the functions it justifies building on SHA-256"
license: "MIT"
---

# Rationale: why SHA-256

Why SHA-256 is the only hash: it is already in Bitcoin's consensus rules, so no new hash function is added to validation, and existing code and hardware acceleration can be reused.

- Location: `SHRINCS.md` lines 269-273 at R0. The heading is at line 269 and the next heading ("Why use WOTS+C in the stateful path?") at line 274. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
