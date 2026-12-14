---
id: "COD-chialisp-stateful"
type: "code-location"
title: "Stateful verification (chialisp-shrincs)"
summary: "The stateful branch: derives depth and index size from the height byte, checks the exact signature length, recomputes the message digest and WOTS+C key and walks the FXMSS path to a candidate sf_root."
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
    lines: "54-78"
    symbol: "stateful"
    permalink: "https://github.com/bramcohen/chialisp-shrincs/blob/285fd6f38ae30e5a55eb55da69b470e6db193ba8/verify.clsp#L54-L78"
links:
  - type: "part-of"
    target: "IMP-impl-chialisp"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-leaf-select"
  - type: "implements"
    target: "SPC-message-digests"
license: "MIT"
---

# Stateful verification (chialisp-shrincs)

The stateful branch: derives depth and index size from the height byte, checks the exact signature length, recomputes the message digest and WOTS+C key and walks the FXMSS path to a candidate sf_root.

Location: `verify.clsp` lines 54-78 of `bramcohen/chialisp-shrincs` at `285fd6f3` (PIN-R0-impl-chialisp; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from comments and definitions; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `verify.clsp` `64b6a522…`. The pin record lists no paths, so the blobs are not in the pins.
