---
id: "SPC-wots-chains"
type: "spec-section"
title: "SHRINCS.md: WOTS chain iteration"
summary: "How the two WOTS schemes iterate their hash chains: wots_tw_chain_iter and wots_c_chain_iter apply F step by step from a start to a stop index and differ only in the ADRS type that tweaks each step."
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
    lines: "1280-1372"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L1280-L1372"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-tweakable-hash"
  - type: "depends-on"
    target: "SPC-adrs"
  - type: "depends-on"
    target: "SPC-parameters"
license: "MIT"
---

# WOTS chain iteration

How the two WOTS schemes iterate their hash chains: wots_tw_chain_iter and wots_c_chain_iter apply F step by step from
a start to a stop index and differ only in the ADRS type that tweaks each step.

- Location: `SHRINCS.md` lines 1280-1372 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading ("WOTS Algorithm")
  is at line 1280 and the next section ("WOTS-TW") starts at line 1373. Subsections: `wots_tw_chain_iter` (1286) and
  `wots_c_chain_iter` (1332). The extent was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on
  2026-12-11.
- Uses: `F` and the `WotsTwHash` and `WotsCHash` address types; the chain widths `WOTS_TW_CHAIN_BITS` and
  `WOTS_C_CHAIN_BITS` from the parameter tables.
- Changed since R0 (lines 1249-1339): only the bound in each entry assertion, rewritten from `<= 2**b - 1` to `<
  2**b`, which is the same condition.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
