---
id: "SPC-shrincs-algorithms"
type: "spec-section"
title: "SHRINCS.md: SHRINCS algorithms"
summary: "The top-level algorithms: key generation, public key from secret key, stateful leaf selection, signing (stateful or stateless fallback) and verification dispatched on the indicator byte."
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
    lines: "2912-3227"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2912-L3227"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-shrincs-keys"
    note: "slices keys by the layout defined there"
  - type: "depends-on"
    target: "SPC-contexts"
    note: "binds ctx on both paths"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "calls fxmss_sign and fxmss_pubkey_from_sig"
  - type: "depends-on"
    target: "SPC-slh-dsa"
    note: "calls slh_dsa_sign and slh_dsa_verify"
  - type: "depends-on"
    target: "SPC-message-digests"
    note: "computes H_msg_sf for the stateful path"
  - type: "depends-on"
    target: "SPC-prfs"
    note: "derives the stateful randomizer with PRF_msg_sf"
  - type: "depends-on"
    target: "SPC-on-managing-state"
    note: "the caller's counter rules for state_ctr"
license: "MIT"
---

# SHRINCS algorithms

The top-level algorithms: key generation, public key from secret key, stateful leaf selection, signing (stateful or stateless fallback) and verification dispatched on the indicator byte.

- Location: `SHRINCS.md` lines 2912-3227 at R0 (confirmed). The heading `#### SHRINCS Algorithms` is at line 2912; the five algorithm headings that follow (2917, 2965, 2983, 3035, 3135) are at the same level, and the range runs to the line before `## On Signing Fallibility` (3228). The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- `SPC-pubkey-from-seckey` (2965) and `SPC-leaf-select` (2983) pin two of its algorithms.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
