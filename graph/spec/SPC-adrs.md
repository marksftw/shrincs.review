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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "656-851"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L656-L851"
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

The 22-byte address that makes every hash call unique: the stateless and stateful formats, the type values for each
path, and the payload layout and serialization of each address type.

- Location: `SHRINCS.md` lines 656-851 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading `### ADRS` is at line
  656 and the next section (`### Hash and Pseudorandom Functions`) at line 852. Subsections: Stateless ADRS Format
  (665), Stateful ADRS Format (675), ADRS Types (685) and ADRS Payloads (703). The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Changed since R0 (lines 633-828): none.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
