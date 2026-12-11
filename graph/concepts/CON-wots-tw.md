---
id: "CON-wots-tw"
type: "concept"
title: "WOTS-TW"
summary: "The WOTS variant of SPHINCS+ and FIPS 205: every chain step is a tweakable hash under its own address, and a checksum signed with extra chains stops chains being moved forward. SHRINCS's stateless path uses it with 32 message chains and 3 checksum chains."
authors: [6456095, 3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
links:
  - type: "instance-of"
    target: "CON-wots"
  - type: "explains"
    target: "SPC-wots-tw"
  - type: "depends-on"
    target: "CON-tweakable-hash"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
  - url: "https://eprint.iacr.org/2019/1086"
    accessed: "2026-12-10"
license: "MIT"
---

# WOTS-TW

WOTS-TW is WOTS (`CON-wots`) instantiated with a tweakable hash (`CON-tweakable-hash`): each chain step
is `F` under an address naming the key pair, chain and step, and the chain ends are compressed with
`T_sl`. The message digest gives 32 base-16 digits; the checksum (480 minus their sum) is written as
3 more digits and signed with 3 extra chains, so raising any message digit would require lowering a
checksum digit, which needs a preimage. It matches FIPS 205 Algorithms 4-8 and is used only on the
stateless path, where compatibility with SLH-DSA matters.
