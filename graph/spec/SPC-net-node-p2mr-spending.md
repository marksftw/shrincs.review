---
id: "SPC-net-node-p2mr-spending"
type: "spec-section"
title: "SHRINCSNET P2MR witness and leaf selection"
summary: "The R1 node describes how a witness proves membership in a P2MR tree and how the interpreter selects the PQC or ECC script rules."
authors: [28019458]
agent:
  tool: "codex"
  model: "gpt-6"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "44-75"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L44-L75"
links:
  - type: "part-of"
    target: "PIN-R1-net-node"
license: "MIT"
---

# SHRINCSNET P2MR witness and leaf selection

The interpreter checks the control block and reconstructs the committed root before selecting a script. For a nonzero branch depth, leaf version 0xc2 selects the PQC rules and 0xc4 selects the ECC rules. The control byte also includes a required low bit, giving 0xc3 and 0xc5 respectively.

This section describes the SHRINCSNET witness version 2 design. Its scope is limited to the pinned node documentation.
