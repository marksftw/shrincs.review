---
id: "SPC-fors"
type: "spec-section"
title: "SHRINCS.md: FORS few-time signatures"
summary: "The forest of random subsets on the stateless path: an informal description, then secret-value generation, node computation, signing and public-key recovery for 10 trees of height 13 that sign the message digest."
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
    lines: "2512-2757"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2512-L2757"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-tweakable-hash"
    note: "hashes leaves and nodes with F and H and compresses roots with T_k"
  - type: "depends-on"
    target: "SPC-prfs"
    note: "derives secret values with PRF"
  - type: "depends-on"
    target: "SPC-base-2b"
    note: "splits the digest into tree indexes"
  - type: "depends-on"
    target: "SPC-adrs"
    note: "FORS address types and forest-wide indexes"
  - type: "depends-on"
    target: "SPC-stateless-parameters"
    note: "tree count and height"
  - type: "depends-on"
    target: "SPC-derived-constants"
license: "MIT"
---

# FORS few-time signatures

The forest of random subsets on the stateless path: an informal description, then secret-value generation, node
computation, signing and public-key recovery for 10 trees of height 13 that sign the message digest.

- Location: `SHRINCS.md` lines 2512-2757 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2512 and
  the next section ("SLH-DSA") starts at line 2758. It contains "Informal Description" (2521) and "FORS Algorithms"
  (2548) with `fors_sk_gen` (2553), `fors_node` (2591), `fors_sign` (2653) and `fors_pubkey_from_sig` (2699). The
  extent was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Uses: `F`, `H`, `T_k`, `PRF`, `base_2b`, the `ForsTree`, `ForsRoots` and `ForsPrf` address types, `SPHX_FORS_HEIGHT`
  (13) and `SPHX_FORS_COUNT` (10) from the stateless parameters, and `FORS_SIGNATURE_SIZE` and `FORS_DIGEST_SIZE` from
  the derived constants.
- Changed since R0 (lines 2422-2662): entry assertions on node height and index were added, and signatures and roots
  are collected in arrays before concatenation. The output is the same.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
