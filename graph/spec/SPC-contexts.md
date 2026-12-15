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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "2965-2973"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2965-L2973"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-slh-dsa"
    note: "ctx is passed through to slh_dsa_sign and slh_dsa_verify"
license: "MIT"
---

# Contexts (ctx)

The context string ctx accepted by signing and verification, which limits a signature to one use; it is passed
unchanged to the SLH-DSA functions on the stateless path.

- Location: `SHRINCS.md` lines 2965-2973 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2965 and
  the next heading (On Managing State) at line 2974. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 2865-2873): none in this section. Its use changed elsewhere: `shrincs_sign` now returns
  `ContextTooLong` and `shrincs_verify` returns false for a context over 255 bytes, where R0 typed `ctx` as at most
  255 bytes (see `SPC-shrincs-algorithms`, `SPC-signing-fallibility`).
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
