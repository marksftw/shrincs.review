---
id: "COD-bench-measure-constants"
type: "code-location"
title: "Measurement of model constants (shrincs-bench)"
summary: "Measures the constants of the block cost model on one machine with an unmodified Bitcoin Core and real mainnet blocks, including the cost ratio of a SHA-256 compression to a BIP340 verification."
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
    path: "model/measure_constants.py"
    lines: "1-729"
    symbol: "measure_constants"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/model/measure_constants.py#L1-L729"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
license: "MIT"
---

# Measurement of model constants (shrincs-bench)

Measures the constants of the block cost model on one machine with an unmodified Bitcoin Core and real mainnet blocks, including the cost ratio of a SHA-256 compression to a BIP340 verification.

Tooling for the cost model; it implements no SHRINCS section.

Location: `model/measure_constants.py` lines 1-729 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `model/measure_constants.py` `d404efff…`. The pin record lists no paths, so the blobs are not in the pins.
