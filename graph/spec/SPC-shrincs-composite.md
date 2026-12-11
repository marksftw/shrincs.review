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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "2926-3342"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2926-L3342"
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

How the stateful and stateless paths form one scheme: the key layouts, contexts, state management, the message-length
limit, and the top-level key generation, leaf selection, signing and verification algorithms.

- Location: `SHRINCS.md` lines 2926-3342 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading `### SHRINCS` is at
  line 2926 and the next section (`## On Signing Fallibility`) at line 3343. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Its subsections are SHRINCS Keys (2933), Contexts (2965), On Managing State (2974), Maximum Message Length (3002)
  and SHRINCS Algorithms (3017), with the five algorithm headings that follow it (3022, 3072, 3090, 3139, 3244).
- Changed since R0 (lines 2831-3227): new MUST rules on secret-key integrity (SHRINCS Keys) and on state-counter
  integrity (On Managing State). Maximum Message Length now has every intermediate function state its own bound.
  Keygen and signing reject depth-zero trees, and signing returns `ContextTooLong`. Verification accepts candidate
  inputs of any length and rejects bad ones. Details are in the child nodes.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
