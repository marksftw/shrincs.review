---
id: "COD-bench-lanes"
type: "code-location"
title: "Multi-lane SHA-256 compression (shrincs-bench)"
summary: "A plain-C SHA-256 compression over N independent lanes and the lane layout of addresses, used to hash many F or H calls of one signature in parallel."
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
    lines: "157-247"
    symbol: "Compress; LaneAdrs; LaneHash"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L157-L247"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
  - type: "implements"
    target: "SPC-tweakable-hash"
license: "MIT"
---

# Multi-lane SHA-256 compression (shrincs-bench)

A plain-C SHA-256 compression over N independent lanes and the lane layout of addresses, used to hash many F or H calls of one signature in parallel.

The verifier is templated on the lane count; zero lanes means one-at-a-time hashing with Bitcoin Core's CSHA256.

Location: `verifier/shrincs_verify.cpp` lines 157-247 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `verifier/shrincs_verify.cpp` `9f49cb29…`. The pin record lists no paths, so the blobs are not in the pins.
