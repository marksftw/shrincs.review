---
id: "SPC-message-digests"
type: "spec-section"
title: "SHRINCS.md: Message digests"
summary: "How a message, its context and a randomiser are hashed into the digest that gets signed."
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
    lines: "1114-1192"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L1114-L1192"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "part-of"
    target: "SPC-hash-and-prf-functions"
  - type: "depends-on"
    target: "SPC-adrs"
license: "MIT"
---

# Message digests

How a message, its context and a randomiser are hashed into the digest that gets signed.

- Location: `SHRINCS.md` lines 1114-1192 at R0.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
