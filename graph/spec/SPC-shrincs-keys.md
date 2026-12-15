---
id: "SPC-shrincs-keys"
type: "spec-section"
title: "SHRINCS.md: SHRINCS keys"
summary: "Layout of the 48-byte public key (pk_seed, sl_root, sf_root) and the 82-byte secret key (adding sk_seed, sk_prf and the two structure bytes), which prefixes are valid SLH-DSA keys, and the R1 rule that a secret key must equal keygen's output and be checked on import."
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
    lines: "2933-2964"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2933-L2964"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-slh-dsa"
    note: "states that the key prefixes are valid SLH-DSA keys"
  - type: "depends-on"
    target: "SPC-fxmss-shapes"
    note: "the two structure bytes in the secret key"
license: "MIT"
---

# SHRINCS keys

Layout of the 48-byte public key (pk_seed, sl_root, sf_root) and the 82-byte secret key (adding sk_seed, sk_prf and
the two structure bytes), which prefixes are valid SLH-DSA keys, and the R1 rule that a secret key must equal keygen's
output and be checked on import.

- Location: `SHRINCS.md` lines 2933-2964 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2933 and
  the next heading (Contexts) at line 2965. The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 2838-2864): five lines added. The secret key's copies of `sl_root` and `sf_root` are used as
  they are by signing and by `shrincs_pubkey_from_seckey`. Hence three MUST rules: a signing key must equal
  `shrincs_keygen`'s output for its seed and structure, it must not be modified between key generation and signing,
  and an implementation importing a secret key must check that equality.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
