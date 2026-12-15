---
id: "COD-chialisp-tests"
type: "code-location"
title: "Tests (chialisp-shrincs)"
summary: "A Python test suite that compiles the Chialisp program and checks upstream-generated signatures plus hostile inputs."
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
    path: "test_shrincs.py"
    lines: "1-139"
    symbol: "ShrincsTests"
    permalink: "https://github.com/bramcohen/chialisp-shrincs/blob/285fd6f38ae30e5a55eb55da69b470e6db193ba8/test_shrincs.py#L1-L139"
links:
  - type: "part-of"
    target: "IMP-impl-chialisp"
license: "MIT"
---

# Tests (chialisp-shrincs)

A Python test suite that compiles the Chialisp program and checks upstream-generated signatures plus hostile inputs.

Test infrastructure; it implements no SHRINCS section. Not run for this record.

Location: `test_shrincs.py` lines 1-139 of `bramcohen/chialisp-shrincs` at `285fd6f3` (PIN-R0-impl-chialisp; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from comments and definitions; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `test_shrincs.py` `6e263d4f…`. The pin record lists no paths, so the blobs are not in the pins.
