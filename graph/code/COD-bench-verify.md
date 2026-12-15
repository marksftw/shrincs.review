---
id: "COD-bench-verify"
type: "code-location"
title: "SHRINCS verification (shrincs-bench)"
summary: "The verify-only port of shrincs_verify: key and context checks, dispatch on the indicator byte, and the stateful and stateless verification paths built from the helpers above."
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
    lines: "421-515"
    symbol: "Verify"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L421-L515"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# SHRINCS verification (shrincs-bench)

The verify-only port of shrincs_verify: key and context checks, dispatch on the indicator byte, and the stateful and stateless verification paths built from the helpers above.

It rejects a context longer than 255 bytes explicitly before any hashing; the reference states that bound only in its type annotation.

Location: `verifier/shrincs_verify.cpp` lines 421-515 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `verifier/shrincs_verify.cpp` `9f49cb29…`. The pin record lists no paths, so the blobs are not in the pins.
