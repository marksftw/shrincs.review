---
id: "CON-tweakable-hash"
type: "concept"
title: "Tweakable hash"
summary: "A hash that also takes a public seed and a per-call tweak, so that attacks on one call do not carry over to another."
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
  - type: "instance-of"
    target: "CON-hash-function"
  - type: "explains"
    target: "SPC-tweakable-hash"
license: "MIT"
---

# Tweakable hash

A hash that also takes a public seed and a per-call tweak, so that attacks on one call do not carry over to another.

A seed concept node, written in our own words. Corrections and richer explanations are welcome as `graph-curation` PRs.
