---
id: "COD-yuvadm-tweak"
type: "code-location"
title: "Tweakable hash and HMAC (yuvadm shrincs)"
summary: "The SHA-256 tweakable hash, keyed once per seed, with chain iteration, and a truncated HMAC-SHA-256 used for the message PRFs."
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
    path: "src/tweak.rs"
    lines: "1-72"
    symbol: "TweakHash; hash; chain; hash_encoded; hmac_sha256_trunc"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/tweak.rs#L1-L72"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-tweakable-hash"
  - type: "implements"
    target: "SPC-hash-and-prf-functions"
  - type: "implements"
    target: "SPC-wots-chains"
license: "MIT"
---

# Tweakable hash and HMAC (yuvadm shrincs)

The SHA-256 tweakable hash, keyed once per seed, with chain iteration, and a truncated HMAC-SHA-256 used for the message PRFs.

Location: `src/tweak.rs` lines 1-72 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/tweak.rs` `e81498df…`. The pin record lists no paths, so the blobs are not in the pins.
