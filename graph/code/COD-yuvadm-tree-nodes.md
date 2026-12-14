---
id: "COD-yuvadm-tree-nodes"
type: "code-location"
title: "Tree node computation (yuvadm shrincs)"
summary: "Helpers computing XMSS nodes, balanced and unbalanced FXMSS nodes and FXMSS leaves, shared by key generation and signing."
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
    lines: "170-277"
    symbol: "xmss_node; balanced_node; unbalanced_node; fxmss_leaf"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/keygen.rs#L170-L277"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-xmss"
license: "MIT"
---

# Tree node computation (yuvadm shrincs)

Helpers computing XMSS nodes, balanced and unbalanced FXMSS nodes and FXMSS leaves, shared by key generation and signing.

Location: `src/keygen.rs` lines 170-277 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/keygen.rs` `a1204562…`. The pin record lists no paths, so the blobs are not in the pins.
