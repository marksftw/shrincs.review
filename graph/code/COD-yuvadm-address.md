---
id: "COD-yuvadm-address"
type: "code-location"
title: "Typed ADRS encodings (yuvadm shrincs)"
summary: "A typed address with one variant per address kind of the draft, encoded to the 22-byte ADRS."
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
    path: "src/address.rs"
    lines: "1-191"
    symbol: "Address; AddressKind; to_bytes"
    permalink: "https://github.com/yuvadm/shrincs/blob/fa5eb85a664562efc74a50a99b69e4cdf71819ca/src/address.rs#L1-L191"
links:
  - type: "part-of"
    target: "IMP-impl-yuvadm"
  - type: "implements"
    target: "SPC-adrs"
license: "MIT"
---

# Typed ADRS encodings (yuvadm shrincs)

A typed address with one variant per address kind of the draft, encoded to the 22-byte ADRS.

Location: `src/address.rs` lines 1-191 of `yuvadm/shrincs` at `fa5eb85a` (PIN-R0-impl-yuvadm; BIP window `f6ec72b`; upstream MIT). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `src/address.rs` `6449b7d8…`. The pin record lists no paths, so the blobs are not in the pins.
