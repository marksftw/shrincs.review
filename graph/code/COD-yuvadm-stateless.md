---
id: "COD-yuvadm-stateless"
type: "code-location"
title: "Stateless path (yuvadm shrincs)"
summary: "Stateless SLH-DSA signing and verification: the stateless message digest split, FORS signing and root recovery, XMSS layers and WOTS-TW digits, signing and key recovery."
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
    path: "src/stateless.rs"
    lines: "1-393"
    symbol: "message_digest; verify; sign_into; fors_root; xmss_root; wots_tw_digits; wots_tw_root"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/stateless.rs#L1-L393"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-hypertree"
  - type: "implements"
    target: "SPC-wots-tw"
  - type: "implements"
    target: "SPC-message-digests"
license: "MIT"
---

# Stateless path (yuvadm shrincs)

Stateless SLH-DSA signing and verification: the stateless message digest split, FORS signing and root recovery, XMSS layers and WOTS-TW digits, signing and key recovery.

Location: `src/stateless.rs` lines 1-393 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/stateless.rs` `eef3540a…`. The pin record lists no paths, so the blobs are not in the pins.
