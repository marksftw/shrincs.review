---
id: "SPC-hash-and-prf-functions"
type: "spec-section"
title: "SHRINCS.md: Hash and PRF functions"
summary: "The hash, pseudorandom and message-digest functions. All are built on SHA-256, the message PRFs through HMAC-SHA256, and most outputs are truncated to 16 bytes. Also states the input-length limits that bound a SHRINCS message."
authors: [6456095, 23396902]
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
    lines: "852-1239"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L852-L1239"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
license: "MIT"
---

# Hash and PRF functions

The hash, pseudorandom and message-digest functions. All are built on SHA-256, the message PRFs through HMAC-SHA256,
and most outputs are truncated to 16 bytes. Also states the input-length limits that bound a SHRINCS message.

- Location: `SHRINCS.md` lines 852-1239 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 852 and
  the next section ("WOTS Schemes") starts at line 1240. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Children: `SPC-tweakable-hash` (lines 878-1022), `SPC-prfs` (1023-1142) and `SPC-message-digests` (1143-1223). The
  "Implementation Notes" subsection follows at lines 1224-1239.
- Changed since R0: the introduction now states the SHA-256 and HMAC-SHA256 input-length limits behind the maximum
  message length (lines 870-872).
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
