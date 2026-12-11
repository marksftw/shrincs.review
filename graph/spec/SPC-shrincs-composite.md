---
id: "SPC-shrincs-composite"
type: "spec-section"
title: "SHRINCS.md: SHRINCS composition"
summary: "How the stateful and stateless paths form one scheme: the key layouts, contexts, state management, the message-length limit, and the top-level key generation, leaf selection, signing and verification algorithms."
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
    lines: "2831-3227"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2831-L3227"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "the stateful component it combines"
  - type: "depends-on"
    target: "SPC-slh-dsa"
    note: "the stateless component it combines"
license: "MIT"
---

# SHRINCS composition

How the stateful and stateless paths form one scheme: the key layouts, contexts, state management, the message-length limit, and the top-level key generation, leaf selection, signing and verification algorithms.

- Location: `SHRINCS.md` lines 2831-3227 at R0 (confirmed). The heading `### SHRINCS` is at line 2831 and the next heading of equal or higher level (`## On Signing Fallibility`) is at line 3228. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Its subsections are SHRINCS Keys (2838), Contexts (2865), On Managing State (2874), Maximum Message Length (2901) and SHRINCS Algorithms (2912) with the five algorithm headings that follow it.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
