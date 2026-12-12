---
id: "SPC-net-node-p2mr-tripwire"
type: "spec-section"
title: "SHRINCSNET P2MR Tripwire"
summary: "The R1 node documents a two-leaf Tripwire output, how the chain records a spend of that output and when the ECC restriction takes effect."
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
    lines: "184-210"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L184-L210"
links:
  - type: "part-of"
    target: "PIN-R1-net-node"
license: "MIT"
---

# SHRINCSNET P2MR Tripwire

The Tripwire tree contains two copies of the same P-521 leaf. The node records a confirmed spend with a marker in the UTXO set. The restriction on ECC leaves applies from the next block.

The helper code constructs the output, identifies the marker outpoint and screens potential ECC spends. The witness interpreter enforces the ECC restriction when the corresponding flag is set. Block processing determines when to set that flag.
