---
id: "CON-stateful-hbs"
type: "concept"
title: "Stateful hash-based signature"
summary: "A many-time scheme built from one-time keys where the signer must never reuse a key, so it keeps state between signatures."
authors: [6456095]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
links:
  - type: "explains"
    target: "SPC-why-statefulness"
  - type: "explains"
    target: "SPC-statefulness-safety"
  - type: "explains"
    target: "SPC-on-managing-state"
  - type: "instance-of"
    target: "CON-digital-signature"
license: "MIT"
---

# Stateful hash-based signature

A many-time scheme built from one-time keys where the signer must never reuse a key, so it keeps state between signatures.

A seed concept node, written in our own words. Corrections and richer explanations are welcome as `graph-curation` PRs.
