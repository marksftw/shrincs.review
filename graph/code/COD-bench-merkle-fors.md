---
id: "COD-bench-merkle-fors"
type: "code-location"
title: "Merkle paths and FORS (shrincs-bench)"
summary: "Authentication-path walking with a caller-supplied parent address per level, and FORS public-key recovery from a FORS signature and digest."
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
    lines: "321-395"
    symbol: "MerklePath; Fors"
    permalink: "https://github.com/jonasnick/shrincs-bench/blob/13dd66d11acad092b0bf2dae64c511eb5570bd67/verifier/shrincs_verify.cpp#L321-L395"
links:
  - type: "part-of"
    target: "IMP-impl-bench"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-xmss"
license: "MIT"
---

# Merkle paths and FORS (shrincs-bench)

Authentication-path walking with a caller-supplied parent address per level, and FORS public-key recovery from a FORS signature and digest.

MerklePath serves the XMSS layers, the FXMSS walk and the FORS trees alike.

Location: `verifier/shrincs_verify.cpp` lines 321-395 of `jonasnick/shrincs-bench` at `13dd66d1` (PIN-R0-impl-bench; BIP window `ad93be7`; upstream has no license, so nothing is reproduced). Structural description in our own words from comments and declarations; correctness is not reviewed. Blobs checked against the repository tree: `verifier/shrincs_verify.cpp` `9f49cb29…`. The pin record lists no paths, so the blobs are not in the pins.
