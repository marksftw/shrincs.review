---
id: "IMP-impl-rue"
type: "implementation"
title: "rue-shrincs"
summary: "Verify-only family-A port in Rue with a Rust driver, BIP window a5891ec5. Tier-3."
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
  - pin: "PIN-R0-impl-rue"
    path: "."
    permalink: "https://github.com/Rigidity/rue-shrincs/tree/fd732341731364bc2963dcf75276d983432d0a45/"
links:
  - type: "cites"
    target: "PIN-R0-impl-rue"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window a5891ec5"
license: "MIT"
---

# rue-shrincs

Verify-only family-A port in Rue with a Rust driver, BIP window a5891ec5. Tier-3.

- Repository: `Rigidity/rue-shrincs` at `fd732341731364bc2963dcf75276d983432d0a45`
- Family: A; review tier: Tier-3; BIP window: a5891ec5
- Upstream license: `Apache-2.0` (see `baseline/R0/PIN-R0-impl-rue.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
