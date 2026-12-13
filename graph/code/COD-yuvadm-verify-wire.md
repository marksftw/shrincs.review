---
id: "COD-yuvadm-verify-wire"
type: "code-location"
title: "Verification dispatch and wire parsing (yuvadm shrincs)"
summary: "The public verify entry with dispatch to the two paths, the context header, digit extraction and Merkle root helpers, and borrowed wire views of keys and signatures, whose parsing does not imply validity."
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
    path: "src/verify.rs"
    lines: "1-75"
    symbol: "verify; context_header; digit; merkle_root"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/verify.rs#L1-L75"
  - pin: "PIN-R0-impl-yuvadm"
    path: "src/wire.rs"
    lines: "1-167"
    symbol: "PublicKey; Signature; StatefulSignature"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/wire.rs#L1-L167"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-shrincs-composite"
  - type: "implements"
    target: "SPC-contexts"
  - type: "implements"
    target: "SPC-base-2b"
license: "MIT"
---

# Verification dispatch and wire parsing (yuvadm shrincs)

The public verify entry with dispatch to the two paths, the context header, digit extraction and Merkle root helpers, and borrowed wire views of keys and signatures, whose parsing does not imply validity.

Location: `src/verify.rs` lines 1-75; `src/wire.rs` lines 1-167 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/verify.rs` `26ffca65…`, `src/wire.rs` `df27996b…`. The pin record lists no paths, so the blobs are not in the pins.
