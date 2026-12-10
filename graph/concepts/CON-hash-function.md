---
id: "CON-hash-function"
type: "concept"
title: "Cryptographic hash function"
summary: "A function mapping any input to a fixed-size output, assumed hard to invert or to collide; SHRINCS uses SHA-256 truncated to 16 bytes."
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
    target: "SPC-hash-and-prf-functions"
  - type: "explains"
    target: "SPC-why-sha256"
  - type: "explains"
    target: "SPC-padding"
license: "MIT"
---

# Cryptographic hash function

A function mapping any input to a fixed-size output, assumed hard to invert or to collide; SHRINCS uses SHA-256 truncated to 16 bytes.

A seed concept node, written in our own words. Corrections and richer explanations are welcome as `graph-curation` PRs.
