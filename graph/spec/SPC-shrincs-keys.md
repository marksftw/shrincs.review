---
id: "SPC-shrincs-keys"
type: "spec-section"
title: "SHRINCS.md: SHRINCS keys"
summary: "Layout of the 48-byte public key (pk_seed, sl_root, sf_root) and the 82-byte secret key (adding sk_seed, sk_prf and the two structure bytes), and which prefixes are valid SLH-DSA keys."
authors: [6456095, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "2838-2864"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2838-L2864"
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

Layout of the 48-byte public key (pk_seed, sl_root, sf_root) and the 82-byte secret key (adding sk_seed, sk_prf and the two structure bytes), and which prefixes are valid SLH-DSA keys.

- Location: `SHRINCS.md` lines 2838-2864 at R0. The heading is at line 2838, the key-structure figure at line 2863, and the next heading ("Contexts") at line 2865. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
