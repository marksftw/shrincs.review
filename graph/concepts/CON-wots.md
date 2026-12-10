---
id: "CON-wots"
type: "concept"
title: "Winternitz one-time signature (WOTS)"
summary: "A one-time signature that signs base-2^w digits by walking hash chains, trading signature size for hashing work."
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
    target: "CON-lamport-ots"
  - type: "explains"
    target: "SPC-wots-informal"
  - type: "explains"
    target: "SPC-wots-chains"
  - type: "explains"
    target: "SPC-base-2b"
license: "MIT"
---

# Winternitz one-time signature (WOTS)

A one-time signature that signs base-2^w digits by walking hash chains, trading signature size for hashing work.

A seed concept node, written in our own words. Corrections and richer explanations are welcome as `graph-curation` PRs.
