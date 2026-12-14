---
id: "COD-bench-block-cost-model"
type: "code-location"
title: "Block validation cost model (shrincs-bench)"
summary: "A model of the validation cost of full 4M-weight blocks of SHRINCS spends in a Bitcoin Core node, in units of one BIP340 verification, counting SHA-256 work from serialization and verification; it compares w = 64 with w = 16."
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
    path: "model/shrincs_block_cost.py"
    lines: "1-523"
    symbol: "shrincs_block_cost"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/model/shrincs_block_cost.py#L1-L523"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
license: "MIT"
---

# Block validation cost model (shrincs-bench)

A model of the validation cost of full 4M-weight blocks of SHRINCS spends in a Bitcoin Core node, in units of one BIP340 verification, counting SHA-256 work from serialization and verification; it compares w = 64 with w = 16.

A cost model rather than an implementation of a SHRINCS section; it bears on how expensive SHRINCS witnesses are to validate.

Location: `model/shrincs_block_cost.py` lines 1-523 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `model/shrincs_block_cost.py` `ccc7376e…`. The pin record lists no paths, so the blobs are not in the pins.
