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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "2974-3001"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2974-L3001"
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

Normative signer-state rules: why one-time leaf reuse is fatal, the practices that cause it (backup and restore,
unprotected storage, export, concurrent signing), the persist-before-release and exhaustion rules, and the stateless
fallback when state is uncertain.

- Location: `SHRINCS.md` lines 2974-3001 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2974 and
  the next heading ("Maximum Message Length") is at line 3002. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- It points to `docs/state.md` (`SPC-docs-state-md`) for further guidance.
- Changed since R0 (lines 2874-2900): a new normative sentence says implementations MUST ensure the state counter
  changes only through the specified updates, accidental or malicious changes included. The protection against
  unauthorised modification moved there out of the storage recommendation, which still encourages durable, persistent,
  rollback-resistant storage.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
