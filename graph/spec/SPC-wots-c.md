---
id: "SPC-wots-c"
type: "spec-section"
title: "SHRINCS.md: WOTS+C (stateful side)"
summary: "The constant-sum Winternitz variant with a grinding counter, used for each stateful leaf; signing can fail and retry."
authors: [6456095, 3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "1566-1809"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L1566-L1809"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-chains"
  - type: "depends-on"
    target: "SPC-base-2b"
  - type: "depends-on"
    target: "SPC-prfs"
  - type: "depends-on"
    target: "SPC-tweakable-hash"
  - type: "depends-on"
    target: "SPC-h-grind"
  - type: "cites"
    target: "SPC-signing-fallibility"
license: "MIT"
---

# WOTS+C (stateful side)

The constant-sum Winternitz variant with a grinding counter, used for each stateful leaf; signing can fail and retry.

- Location: `SHRINCS.md` lines 1566-1809 at R0.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
