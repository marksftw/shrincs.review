---
id: "IMP-impl-chialisp"
type: "implementation"
title: "chialisp-shrincs"
summary: "Verify-only family-A port for CLVM at BIP window a5891ec5; empty ctx only. Tier-3."
authors: [6456095]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-chialisp"
    path: "."
    permalink: "https://github.com/bramcohen/chialisp-shrincs/tree/285fd6f38ae30e5a55eb55da69b470e6db193ba8/"
links:
  - type: "cites"
    target: "PIN-R0-impl-chialisp"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window a5891ec5"
license: "MIT"
---

# chialisp-shrincs

Verify-only family-A port for CLVM at BIP window a5891ec5; empty ctx only. Tier-3.

- Repository: `bramcohen/chialisp-shrincs` at `285fd6f38ae30e5a55eb55da69b470e6db193ba8`
- Family: A; review tier: Tier-3; BIP window: a5891ec5
- Upstream license: `Apache-2.0` (see `baseline/R0/PIN-R0-impl-chialisp.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
