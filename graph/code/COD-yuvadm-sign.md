---
id: "COD-yuvadm-sign"
type: "code-location"
title: "Top-level signing (yuvadm shrincs)"
summary: "The signature type with stateful and stateless classification, and the top-level sign function choosing between stateful FXMSS and the stateless SLH-DSA fallback."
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
    path: "src/sign.rs"
    lines: "1-219"
    symbol: "Signature; sign; sign_with_max_balanced_depth"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/sign.rs#L1-L219"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Top-level signing (yuvadm shrincs)

The signature type with stateful and stateless classification, and the top-level sign function choosing between stateful FXMSS and the stateless SLH-DSA fallback.

Location: `src/sign.rs` lines 1-219 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/sign.rs` `b8fb8ea0…`. The pin record lists no paths, so the blobs are not in the pins.
