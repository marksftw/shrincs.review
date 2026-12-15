---
id: "COD-chialisp-vector-gen"
type: "code-location"
title: "Vector generation (chialisp-shrincs)"
summary: "A script that regenerates the test fixtures with the pinned, unmodified upstream Python reference."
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
    path: "generate_vectors.py"
    lines: "1-87"
    symbol: "main"
    permalink: "https://github.com/bramcohen/chialisp-shrincs/blob/285fd6f38ae30e5a55eb55da69b470e6db193ba8/generate_vectors.py#L1-L87"
links:
  - type: "part-of"
    target: "IMP-impl-chialisp"
  - type: "cites"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Vector generation (chialisp-shrincs)

A script that regenerates the test fixtures with the pinned, unmodified upstream Python reference.

Tooling; not run for this record.

Location: `generate_vectors.py` lines 1-87 of `bramcohen/chialisp-shrincs` at `285fd6f3` (PIN-R0-impl-chialisp; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from comments and definitions; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `generate_vectors.py` `2ea66580…`. The pin record lists no paths, so the blobs are not in the pins.
