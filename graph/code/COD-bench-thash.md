---
id: "COD-bench-thash"
type: "code-location"
title: "Tweakable hash from the pk_seed midstate (shrincs-bench)"
summary: "The one-at-a-time tweakable hash SHA-256(pk_seed || 0^48 || ADRS || M) truncated to 16 bytes, started from a pk_seed midstate computed once per verification."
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
    lines: "144-156"
    symbol: "Thash"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L144-L156"
  - pin: "PIN-R0-impl-bench"
    path: "verifier/shrincs_verify.cpp"
    lines: "405-420"
    symbol: "MakeThash"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L405-L420"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
  - type: "implements"
    target: "SPC-tweakable-hash"
license: "MIT"
---

# Tweakable hash from the pk_seed midstate (shrincs-bench)

The one-at-a-time tweakable hash SHA-256(pk_seed || 0^48 || ADRS || M) truncated to 16 bytes, started from a pk_seed midstate computed once per verification.

This is the midstate caching that SHRINCS.md recommends for performance.

Location: `verifier/shrincs_verify.cpp` lines 144-156; `verifier/shrincs_verify.cpp` lines 405-420 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `verifier/shrincs_verify.cpp` `9f49cb29…`. The pin record lists no paths, so the blobs are not in the pins.
