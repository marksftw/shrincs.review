---
id: "CON-message-digest"
type: "concept"
title: "Randomised message digest"
summary: "Hashing the message with a randomiser and context before signing, so the signed value is unpredictable to an attacker."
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
    target: "SPC-message-digests"
  - type: "explains"
    target: "SPC-prfs"
  - type: "depends-on"
    target: "CON-hash-function"
license: "MIT"
---

# Randomised message digest

Hashing the message with a randomiser and context before signing, so the signed value is unpredictable to an attacker.

A seed concept node, written in our own words. Corrections and richer explanations are welcome as `graph-curation` PRs.
