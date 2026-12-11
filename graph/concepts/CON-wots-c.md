---
id: "CON-wots-c"
type: "concept"
title: "WOTS+C (constant-sum WOTS with counter)"
summary: "A WOTS variant that grinds a counter until the digest's digits have a fixed sum, removing the checksum chains; signing may fail."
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
    target: "SPC-wots-c"
  - type: "explains"
    target: "SPC-h-grind"
  - type: "explains"
    target: "SPC-why-wots-c"
  - type: "explains"
    target: "SPC-signing-fallibility"
  - type: "depends-on"
    target: "CON-tweakable-hash"
sources:
  - url: "https://eprint.iacr.org/2022/778"
    accessed: "2026-12-10"
license: "MIT"
---

# WOTS+C (constant-sum WOTS with counter)

A WOTS variant that grinds a counter until the digest's digits have a fixed sum, removing the checksum chains; signing may fail.

A seed concept node, written in our own words. Corrections and richer explanations are welcome as `graph-curation` PRs.
