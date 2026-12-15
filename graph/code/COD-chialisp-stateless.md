---
id: "COD-chialisp-stateless"
type: "code-location"
title: "Hypertree and stateless verification (chialisp-shrincs)"
summary: "The hypertree walk over layers and the stateless branch: an exact 5777-byte length check, the H_msg_sl digest split into FORS digest, tree and leaf index, then FORS and the hypertree to a candidate sl_root."
authors: [3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-chialisp"
    path: "verify.clsp"
    lines: "91-114"
    symbol: "hypertree; stateless"
    permalink: "https://github.com/bramcohen/chialisp-shrincs/blob/285fd6f38ae30e5a55eb55da69b470e6db193ba8/verify.clsp#L91-L114"
links:
  - type: "part-of"
    target: "IMP-impl-chialisp"
  - type: "implements"
    target: "SPC-hypertree"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-message-digests"
license: "MIT"
---

# Hypertree and stateless verification (chialisp-shrincs)

The hypertree walk over layers and the stateless branch: an exact 5777-byte length check, the H_msg_sl digest split into FORS digest, tree and leaf index, then FORS and the hypertree to a candidate sl_root.

Location: `verify.clsp` lines 91-114 of `bramcohen/chialisp-shrincs` at `285fd6f3` (PIN-R0-impl-chialisp; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from comments and definitions; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `verify.clsp` `64b6a522…`. The pin record lists no paths, so the blobs are not in the pins.
