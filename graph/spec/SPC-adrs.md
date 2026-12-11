---
id: "SPC-adrs"
type: "spec-section"
title: "SHRINCS.md: ADRS: hash-call addresses"
summary: "The 22-byte address that makes every hash call unique: the stateless and stateful formats, the type values for each path, and the payload layout and serialization of each address type."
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
    lines: "633-828"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L633-L828"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-value-types"
    note: "fields are serialized as fixed-width big-endian integers"
  - type: "depends-on"
    target: "SPC-parameters"
    note: "the field ranges follow the layer count and FXMSS height"
license: "MIT"
---

# ADRS: hash-call addresses

The 22-byte address that makes every hash call unique: the stateless and stateful formats, the type values for each path, and the payload layout and serialization of each address type.

- Location: `SHRINCS.md` lines 633-828 at R0 (confirmed). The heading `### ADRS` is at line 633 and the next section (`### Hash and Pseudorandom Functions`) at line 829. The extent was checked against blob `0aa1d997043ebfba4ab4db665eab65dbdb66bee3` on 2026-12-11.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
