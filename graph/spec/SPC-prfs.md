---
id: "SPC-prfs"
type: "spec-section"
title: "SHRINCS.md: Pseudorandom functions"
summary: "The keyed functions that derive secret key material from sk_seed (PRF) and the per-message randomiser from sk_prf (PRF_msg_sl and PRF_msg_sf, both on HMAC-SHA256)."
authors: [6456095, 3104223, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "1023-1142"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L1023-L1142"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "part-of"
    target: "SPC-hash-and-prf-functions"
  - type: "depends-on"
    target: "SPC-adrs"
license: "MIT"
---

# Pseudorandom functions

The keyed functions that derive secret key material from sk_seed (PRF) and the per-message randomiser from sk_prf
(PRF_msg_sl and PRF_msg_sf, both on HMAC-SHA256).

- Location: `SHRINCS.md` lines 1023-1142 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 1023 and
  the next heading ("Message Digest Functions") is at line 1143. It defines `hmac_sha256` (1030), `PRF` (1050),
  `PRF_msg_sl` (1077) and `PRF_msg_sf` (1103). The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
