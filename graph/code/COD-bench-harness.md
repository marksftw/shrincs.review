---
id: "COD-bench-harness"
type: "code-location"
title: "Test and benchmark harness (shrincs-bench)"
summary: "The command-line harness: reads test vectors in hex, checks every vector verifies in every variant and that tampered ones fail, and times the variants against BIP340 verification."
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
    lines: "516-758"
    symbol: "test and bench modes"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L516-L758"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
license: "MIT"
---

# Test and benchmark harness (shrincs-bench)

The command-line harness: reads test vectors in hex, checks every vector verifies in every variant and that tampered ones fail, and times the variants against BIP340 verification.

Benchmark infrastructure; it implements no SHRINCS section.

Location: `verifier/shrincs_verify.cpp` lines 516-758 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `verifier/shrincs_verify.cpp` `9f49cb29…`. The pin record lists no paths, so the blobs are not in the pins.
