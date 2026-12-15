---
id: "SPC-hypertree"
type: "spec-section"
title: "SHRINCS.md: Hypertree"
summary: "The 5-layer tree of trees used by the stateless path."
authors: [6456095, 3104223, 23396902]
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
    lines: "2066-2169"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2066-L2169"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-xmss"
  - type: "depends-on"
    target: "SPC-stateless-parameters"
  - type: "depends-on"
    target: "SPC-derived-constants"
license: "MIT"
---

# Hypertree

The 5-layer tree of trees used by the stateless path.

- Location: `SHRINCS.md` lines 2066-2169 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2066 and
  the next section ("FXMSS") starts at line 2170. Subsections: `hypertree_sign` (2085) and `hypertree_verify` (2127).
  The extent was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Uses: `xmss_sign`, `xmss_pubkey_from_sig`, `SPHX_LAYER_COUNT` (5) and `SPHX_XMSS_HEIGHT` (9) from the stateless
  parameters, and `HYPERTREE_SIGNATURE_SIZE` from the derived constants.
- Changed since R0 (lines 2022-2119): entry assertions on the tree and leaf indexes were added, and the per-layer
  signatures are collected in an array before concatenation. The output is the same.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
