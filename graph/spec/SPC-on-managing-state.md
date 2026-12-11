---
id: "SPC-on-managing-state"
type: "spec-section"
title: "SHRINCS.md: On managing state"
summary: "Normative signer-state rules: why one-time leaf reuse is fatal, the practices that cause it (backup and restore, unprotected storage, export, concurrent signing), the persist-before-release and exhaustion rules, and the stateless fallback when state is uncertain."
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
    lines: "2874-2900"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2874-L2900"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-schemes"
    note: "relies on the one-time-signature reuse argument made there"
  - type: "depends-on"
    target: "SPC-leaf-select"
    note: "the counter-to-leaf mapping whose counters the rules protect"
license: "MIT"
---

# On managing state

Normative signer-state rules: why one-time leaf reuse is fatal, the practices that cause it (backup and restore, unprotected storage, export, concurrent signing), the persist-before-release and exhaustion rules, and the stateless fallback when state is uncertain.

- Location: `SHRINCS.md` lines 2874-2900 at R0. The heading is at line 2874 and the next heading ("Maximum Message Length") at line 2901. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- It points to `docs/state.md` (`SPC-docs-state-md`) for further guidance.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
