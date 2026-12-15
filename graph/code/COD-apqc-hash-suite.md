---
id: "COD-apqc-hash-suite"
type: "code-location"
title: "Hash suite trait (shrincs-rs)"
summary: "A trait collecting every hash role the scheme uses: the tweakable hashes, the grinding hash, the secret PRF, both message randomizers and both message digests, over a digest and MAC primitive."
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
  - pin: "PIN-R0-impl-appliedpqc"
    path: "src/hash.rs"
    lines: "36-168"
    symbol: "HashSuite"
    permalink: "https://github.com/AppliedPQC/shrincs-rs/blob/e4b37e8c7536ae54f616f55d7e5f73970ad18918/src/hash.rs#L36-L168"
links:
  - type: "part-of"
    target: "IMP-impl-appliedpqc"
  - type: "implements"
    target: "SPC-hash-and-prf-functions"
license: "MIT"
---

# Hash suite trait (shrincs-rs)

A trait collecting every hash role the scheme uses: the tweakable hashes, the grinding hash, the secret PRF, both message randomizers and both message digests, over a digest and MAC primitive.

A SHA-256 instantiation (`Sha256`) follows at line 178.

Location: `src/hash.rs` lines 36-168 of `AppliedPQC/shrincs-rs` at `e4b37e8c` (PIN-R0-impl-appliedpqc; BIP window `f6ec72b`). Structural description in our own words; correctness is not reviewed here and no code is copied. Blobs at the pinned commit, checked with `git hash-object` against the repository tree: `src/hash.rs` `98e035d8…`. The pin record lists no paths, so the blobs are not in the pins.
