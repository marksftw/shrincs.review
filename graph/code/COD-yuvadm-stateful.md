---
id: "COD-yuvadm-stateful"
type: "code-location"
title: "Stateful path (yuvadm shrincs)"
summary: "Stateful signing and verification: the stateful message PRF and digest, grinding for the WOTS+C constant digit sum, and WOTS+C key recovery."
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
    path: "src/stateful.rs"
    lines: "1-257"
    symbol: "verify; sign_into; prf_msg_sf; message_digest; grind_constant_sum; wots_c_root"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/stateful.rs#L1-L257"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-wots-c"
  - type: "implements"
    target: "SPC-h-grind"
  - type: "implements"
    target: "SPC-message-digests"
license: "MIT"
---

# Stateful path (yuvadm shrincs)

Stateful signing and verification: the stateful message PRF and digest, grinding for the WOTS+C constant digit sum, and WOTS+C key recovery.

Location: `src/stateful.rs` lines 1-257 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/stateful.rs` `dd5baee9…`. The pin record lists no paths, so the blobs are not in the pins.
