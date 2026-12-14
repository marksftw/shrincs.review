---
id: "SPC-wots-c"
type: "spec-section"
title: "SHRINCS.md: WOTS+C (stateful side)"
summary: "The constant-sum Winternitz variant used for each stateful leaf. The signer grinds a 16-bit counter until the chain indexes sum to WOTS_C_CONSTANT_SUM and must use the smallest; if none of 2^16 works, signing returns WotsCGrindExhausted."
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
    lines: "1600-1845"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L1600-L1845"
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
    target: "SPC-h-grind"
  - type: "cites"
    target: "SPC-signing-fallibility"
  - type: "depends-on"
    target: "SPC-adrs"
  - type: "depends-on"
    target: "SPC-derived-constants"
license: "MIT"
---

# WOTS+C (stateful side)

The constant-sum Winternitz variant used for each stateful leaf. The signer grinds a 16-bit counter until the chain
indexes sum to WOTS_C_CONSTANT_SUM and must use the smallest; if none of 2^16 works, signing returns
WotsCGrindExhausted.

- Location: `SHRINCS.md` lines 1600-1845 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 1600 and
  the next section ("XMSS") starts at line 1846. Subsections: `wots_c_map_digest` (1633),
  `wots_c_grind_to_constant_sum` (1669), `wots_c_pubkey_gen` (1708), `wots_c_sign` (1750) and `wots_c_pubkey_from_sig`
  (1802). The extent was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Uses: `wots_c_chain_iter`, `T_sf`, `PRF`, `H_grind`, `base_2b`, the `WotsCPrf`, `WotsCPk` and `WotsCGrind` address
  types and the `WOTS_C_*` constants.
- Changed since R0 (lines 1566-1809): two output descriptions now state that each index lies in
  `[0, 2**WOTS_C_CHAIN_BITS)`. The smallest-counter rule and the `WotsCGrindExhausted` result were already in R0.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
