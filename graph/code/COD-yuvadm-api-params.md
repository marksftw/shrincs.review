---
id: "COD-yuvadm-api-params"
type: "code-location"
title: "Crate API and parameters (yuvadm shrincs)"
summary: "The crate root of an experimental no_std Rust implementation, re-exporting keygen, sign and verify, and the parameter module with key, seed and context sizes, the FXMSS height and a default cap on balanced tree depth."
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
    path: "src/lib.rs"
    lines: "1-42"
    symbol: "re-exports"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/lib.rs#L1-L42"
  - pin: "PIN-R0-impl-yuvadm"
    path: "src/params.rs"
    lines: "1-71"
    symbol: "N; SEED_SIZE; PUBLIC_KEY_SIZE; SECRET_KEY_SIZE; MAX_CONTEXT_SIZE; DEFAULT_MAX_BALANCED_DEPTH; FXMSS_HEIGHT"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/params.rs#L1-L71"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-shrincs-keys"
  - type: "implements"
    target: "SPC-stateless-parameters"
license: "MIT"
---

# Crate API and parameters (yuvadm shrincs)

The crate root of an experimental no_std Rust implementation, re-exporting keygen, sign and verify, and the parameter module with key, seed and context sizes, the FXMSS height and a default cap on balanced tree depth.

The secret key is 5n + 2 bytes; the two extra bytes carry the tree structure.

Location: `src/lib.rs` lines 1-42; `src/params.rs` lines 1-71 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/lib.rs` `fd3cf99a…`, `src/params.rs` `96d6b103…`. The pin record lists no paths, so the blobs are not in the pins.
