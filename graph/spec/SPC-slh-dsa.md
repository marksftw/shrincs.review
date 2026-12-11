---
id: "SPC-slh-dsa"
type: "spec-section"
title: "SHRINCS.md: SLH-DSA stateless path"
summary: "The stateless path as SLH-DSA with custom parameters: digest computation and index extraction, signing with a FORS signature under a hypertree signature, and verification against sl_root."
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
    lines: "2663-2830"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2663-L2830"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-fors"
    note: "signs the digest with FORS"
  - type: "depends-on"
    target: "SPC-hypertree"
    note: "certifies the FORS key with the hypertree"
  - type: "depends-on"
    target: "SPC-message-digests"
    note: "computes the digest with H_msg_sl"
  - type: "depends-on"
    target: "SPC-prfs"
    note: "derives the randomizer with PRF_msg_sl"
  - type: "depends-on"
    target: "SPC-derived-constants"
    note: "signature and digest-field sizes"
license: "MIT"
---

# SLH-DSA stateless path

The stateless path as SLH-DSA with custom parameters: digest computation and index extraction, signing with a FORS signature under a hypertree signature, and verification against sl_root.

- Location: `SHRINCS.md` lines 2663-2830 at R0 (confirmed). The heading `### SLH-DSA` is at line 2663 and the next section (`### SHRINCS`) at line 2831. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
