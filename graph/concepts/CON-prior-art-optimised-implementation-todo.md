---
id: "CON-prior-art-optimised-implementation-todo"
type: "concept"
title: "Prior art: an optimised implementation is an upstream TODO"
summary: "SHRINCS.md at R0 lists an optimised implementation as future work (line 3256); the reference Python is demonstration code."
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
  - type: "cites"
    target: "SPC-reference-implementation"
  - type: "cites"
    target: "PIN-R0-bip"
  - type: "cites"
    target: "PIN-R0-bip-impl"
license: "MIT"
---

# Prior art: an optimised implementation is an upstream TODO

The specification at R0 says an optimised implementation is still to do (SHRINCS.md line 3256). The Python reference is naive and not constant-time, so performance or timing remarks about it are known and out of scope.

This is a prior-art node (see ADR 3004): reviewers check it before claiming a finding is new. Upstream items are referenced as code spans, never as clickable links (REQ-1218).
