---
id: "SPC-wots-tw"
type: "spec-section"
title: "SHRINCS.md: WOTS-TW (stateless side)"
summary: "The tweakable-hash Winternitz one-time signature used inside the stateless hypertree."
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
    lines: "1373-1599"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L1373-L1599"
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
    target: "SPC-derived-constants"
  - type: "depends-on"
    target: "SPC-adrs"
license: "MIT"
---

# WOTS-TW (stateless side)

The tweakable-hash Winternitz one-time signature used inside the stateless hypertree.

- Location: `SHRINCS.md` lines 1373-1599 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 1373 and
  the next section ("WOTS+C") starts at line 1600. Subsections: `wots_tw_message_to_indexes` (1397),
  `wots_tw_pubkey_gen` (1478), `wots_tw_sign` (1517) and `wots_tw_pubkey_from_sig` (1558). The extent was checked
  against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Uses: `wots_tw_chain_iter`, `T_sl`, `PRF`, `base_2b`, the `WotsTwPk` and `WotsTwPrf` address types and the
  `WOTS_TW_*` constants.
- Changed since R0 (lines 1340-1565): one output description now states that each digit lies in
  `[0, 2**WOTS_TW_CHAIN_BITS)`; no change to the algorithms.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
