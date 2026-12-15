---
id: "SPC-why-statefulness"
type: "spec-section"
title: "SHRINCS.md: Rationale: why combine stateful and stateless signatures"
summary: "Why one key pair offers both paths: the stateful path trades state handling for smaller signatures and cheaper verification, the stateless path lets every key recover (say, from its seed), and one key per signer keeps scripts simple. sf_root can switch the stateful path off."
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
    lines: "287-311"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L287-L311"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-performance"
    note: "the size and verification figures it quotes"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "the stateful component it motivates"
  - type: "depends-on"
    target: "SPC-shrincs-keys"
license: "MIT"
---

# Rationale: why combine stateful and stateless signatures

Why one key pair offers both paths: the stateful path trades state handling for smaller signatures and cheaper
verification, the stateless path lets every key recover (say, from its seed), and one key per signer keeps scripts
simple. sf_root can switch the stateful path off.

- Location: `SHRINCS.md` lines 287-311 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 287 and the
  next heading ("Isn't statefulness unsafe?", pinned by `SPC-statefulness-safety`) is at line 312. The extent was
  checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 285-295, then "Why statefulness?"): renamed. The size and verification-cost argument is
  kept, now in SHA-256 spelling, and two arguments are added. First, the stateless component is a recovery path for
  every key pair: a key restored from its seed, or one whose state is lost, can always sign. Second, one combined key
  per signer keeps scripts and multisignature policies simpler than separate stateful and stateless keys. It also
  notes that a signer can provably disable the stateful path by setting `sf_root` to a public constant.
- The node keeps its ID; the title follows the R1 heading.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
