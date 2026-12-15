---
id: "COD-bench-wots-chains"
type: "code-location"
title: "WOTS chain completion (shrincs-bench)"
summary: "Completes the chains of one WOTS signature from each digit to the top, addressing each step by height, index, type, key pair, chain and step; used for both WOTS-TW and WOTS+C."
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
    lines: "249-320"
    symbol: "Chains"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L249-L320"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
  - type: "implements"
    target: "SPC-wots-chains"
license: "MIT"
---

# WOTS chain completion (shrincs-bench)

Completes the chains of one WOTS signature from each digit to the top, addressing each step by height, index, type, key pair, chain and step; used for both WOTS-TW and WOTS+C.

In the lane variants a lane that finishes its chain takes the next chain of the same signature.

Location: `verifier/shrincs_verify.cpp` lines 249-320 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `verifier/shrincs_verify.cpp` `9f49cb29…`. The pin record lists no paths, so the blobs are not in the pins.
