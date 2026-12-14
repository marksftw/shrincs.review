---
id: "COD-flockroot-tests"
type: "code-location"
title: "SHRINCS vector tests and vector generator (flockroot)"
summary: "Tests that check stateful and stateless verification against JSON vectors, protocol tests, and a Python generator that produces the vectors from the SHRINCS reference after switching it to the experimental parameter set."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-flockroot"
    path: "tests/stateful.rs"
    lines: "1-125"
    symbol: "matches_python_reference_vector"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/tests/stateful.rs#L1-L125"
  - pin: "PIN-R0-impl-flockroot"
    path: "tests/stateless.rs"
    lines: "1-124"
    symbol: "matches_python_reference_vector"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/tests/stateless.rs#L1-L124"
  - pin: "PIN-R0-impl-flockroot"
    path: "tests/generate_vectors.py"
    lines: "1-108"
    symbol: "main"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/tests/generate_vectors.py#L1-L108"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
license: "MIT"
---

# SHRINCS vector tests and vector generator (flockroot)

Tests that check stateful and stateless verification against JSON vectors, protocol tests, and a Python generator that produces the vectors from the SHRINCS reference after switching it to the experimental parameter set.

Because the generator reuses the reference with altered parameters, the stateful vectors are not R0 vectors.

Location: `tests/stateful.rs` lines 1-125; `tests/stateless.rs` lines 1-124; `tests/generate_vectors.py` lines 1-108 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `tests/stateful.rs` `733f397c…`, `tests/stateless.rs` `02e32cef…`, `tests/generate_vectors.py` `b4a78f73…`. The pin record lists no paths, so the blobs are not in the pins.
