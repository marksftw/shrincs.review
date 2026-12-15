---
id: "IMP-impl-gsr"
type: "implementation"
title: "shrincs-gsr"
summary: "Script verifier for a GSR node at BIP window 4cd63a6. No license; run only in isolated CI. Tier-3."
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
  - pin: "PIN-R0-impl-gsr"
    path: "."
    permalink: "https://github.com/bitcoin-gsr/shrincs-gsr/tree/83ec6cc7f2028736796c44b8cb67019930792ebb/"
links:
  - type: "cites"
    target: "PIN-R0-impl-gsr"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window 4cd63a6"
license: "MIT"
---

# shrincs-gsr

Script verifier for a GSR node at BIP window 4cd63a6. No license; run only in isolated CI. Tier-3.

- Repository: `bitcoin-gsr/shrincs-gsr` at `83ec6cc7f2028736796c44b8cb67019930792ebb`
- Family: A; review tier: Tier-3; BIP window: 4cd63a6
- Upstream license: `none` (see `baseline/R0/PIN-R0-impl-gsr.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
