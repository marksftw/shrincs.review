---
id: "SPC-contexts"
type: "spec-section"
title: "SHRINCS.md: Contexts (ctx)"
summary: "The context string ctx accepted by signing and verification, which limits a signature to one use; it is passed unchanged to the SLH-DSA functions on the stateless path."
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
    lines: "2865-2873"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2865-L2873"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-slh-dsa"
    note: "ctx is passed through to slh_dsa_sign and slh_dsa_verify"
license: "MIT"
---

# Contexts (ctx)

The context string ctx accepted by signing and verification, which limits a signature to one use; it is passed unchanged to the SLH-DSA functions on the stateless path.

- Location: `SHRINCS.md` lines 2865-2873 at R0. The heading is at line 2865 and the next heading ("On Managing State") at line 2874. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
