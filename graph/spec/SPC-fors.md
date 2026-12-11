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
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "2422-2662"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2422-L2662"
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
license: "MIT"
---

# FORS few-time signatures

The forest of random subsets on the stateless path: an informal description, then secret-value generation, node computation, signing and public-key recovery for 10 trees of height 13 that sign the message digest.

- Location: `SHRINCS.md` lines 2422-2662 at R0 (confirmed). The heading `### FORS` is at line 2422, `### FORS Algorithms` at line 2458, and the next section (`### SLH-DSA`) at line 2663. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
