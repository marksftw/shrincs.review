---
id: "COD-yuvadm-fuzz"
type: "code-location"
title: "Verify fuzzer (yuvadm shrincs)"
summary: "A seeded, dependency-free, structure-aware fuzzer for verify, covering arbitrary bytes, exact wire-length boundaries and non-canonical inputs."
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
  - pin: "PIN-R0-impl-yuvadm"
    path: "fuzz/src/bin/fuzz_verify.rs"
    lines: "1-305"
    symbol: "fuzz_verify"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/fuzz/src/bin/fuzz_verify.rs#L1-L305"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
license: "MIT"
---

# Verify fuzzer (yuvadm shrincs)

A seeded, dependency-free, structure-aware fuzzer for verify, covering arbitrary bytes, exact wire-length boundaries and non-canonical inputs.

Test infrastructure; it implements no SHRINCS section. Not run for this record.

Location: `fuzz/src/bin/fuzz_verify.rs` lines 1-305 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `fuzz/src/bin/fuzz_verify.rs` `1c1d211c…`. The pin record lists no paths, so the blobs are not in the pins.
