---
id: "COD-yuvadm-keygen"
type: "code-location"
title: "Key generation and tree structure (yuvadm shrincs)"
summary: "Deterministic key generation from a seed and tree structure (balanced or unbalanced, with depth and capacity), a variant with an explicit balanced-depth cap, and public-key recomputation from a secret key."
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
    path: "src/keygen.rs"
    lines: "1-169"
    symbol: "TreeStructure; keygen; keygen_with_max_balanced_depth; pubkey_from_seckey"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/keygen.rs#L1-L169"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-shrincs-keys"
  - type: "implements"
    target: "SPC-fxmss-shapes"
  - type: "implements"
    target: "SPC-pubkey-from-seckey"
license: "MIT"
---

# Key generation and tree structure (yuvadm shrincs)

Deterministic key generation from a seed and tree structure (balanced or unbalanced, with depth and capacity), a variant with an explicit balanced-depth cap, and public-key recomputation from a secret key.

Location: `src/keygen.rs` lines 1-169 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/keygen.rs` `a1204562…`. The pin record lists no paths, so the blobs are not in the pins.
