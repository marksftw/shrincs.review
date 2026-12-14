---
id: "COD-bench-params-adrs"
type: "code-location"
title: "Parameters, addresses and digit extraction (shrincs-bench)"
summary: "Compile-time parameters and derived constants mirroring impl/shrincs.py, the supported parameter domain for 32-bit index arithmetic, the ADRS types, the 22-byte address layout and base_2b digit extraction."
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
  - pin: "PIN-R0-impl-bench"
    path: "verifier/shrincs_verify.cpp"
    lines: "62-143"
    symbol: "parameters; Adrs; Base2b"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L62-L143"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
  - type: "implements"
    target: "SPC-stateless-parameters"
  - type: "implements"
    target: "SPC-adrs"
license: "MIT"
---

# Parameters, addresses and digit extraction (shrincs-bench)

Compile-time parameters and derived constants mirroring impl/shrincs.py, the supported parameter domain for 32-bit index arithmetic, the ADRS types, the 22-byte address layout and base_2b digit extraction.

Parameters are set by preprocessor macros, defaulting to the BIP's values, so the benchmark can compare alternative parameter sets.

Location: `verifier/shrincs_verify.cpp` lines 62-143 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `verifier/shrincs_verify.cpp` `9f49cb29…`. The pin record lists no paths, so the blobs are not in the pins.
