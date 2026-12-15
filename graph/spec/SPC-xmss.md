---
id: "SPC-xmss"
type: "spec-section"
title: "SHRINCS.md: XMSS Merkle trees"
summary: "XMSS: Merkle trees whose leaves are one-time keys, with authentication paths. Covers the general introduction, which FXMSS also relies on, and the stateless XMSS algorithms over WOTS-TW used in each hypertree layer."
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
    lines: "1846-2065"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L1846-L2065"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-wots-tw"
  - type: "depends-on"
    target: "SPC-tweakable-hash"
  - type: "depends-on"
    target: "SPC-adrs"
  - type: "depends-on"
    target: "SPC-stateless-parameters"
license: "MIT"
---

# XMSS Merkle trees

XMSS: Merkle trees whose leaves are one-time keys, with authentication paths. Covers the general introduction, which
FXMSS also relies on, and the stateless XMSS algorithms over WOTS-TW used in each hypertree layer.

- Location: `SHRINCS.md` lines 1846-2065 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 1846 and
  the next section ("Hypertree Signing") starts at line 2066. It contains the subsection "XMSS (stateless)" (1918)
  with `xmss_node` (1923), `xmss_sign` (1971) and `xmss_pubkey_from_sig` (2017). The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- Uses: `H`, the `wots_tw_*` functions, the `XmssTree` address type, and `SPHX_XMSS_HEIGHT` from the stateless
  parameters.
- Changed since R0 (lines 1810-2021): entry assertions on node and keypair indexes were added, and `xmss_sign` builds
  the authentication path as an array before concatenating it. The output is the same.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
