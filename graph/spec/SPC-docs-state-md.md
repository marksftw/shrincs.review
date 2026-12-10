---
id: "SPC-docs-state-md"
type: "spec-section"
title: "docs/state.md: caller state-management guidance"
summary: "Companion note in the BIP repository on how callers should manage signer state. Bitcoin operational state reuse (RBF, PSBT retries, backup split-brain) is in launch review scope."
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
  - pin: "PIN-R0-bip"
    path: "docs/state.md"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/docs/state.md"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
    note: "same pin (PIN-R0-bip); companion document, see ADR 3003"
license: "MIT"
---

# docs/state.md

State-management guidance for callers, pinned with the BIP draft. Its blob ID is not recorded in docs/02 (unverified). The file carries no license statement of its own, so quotations are limited to 50 words each and 150 per node.

In launch scope (01 §3.5): Replace-By-Fee bumps, PSBT multi-round signing retries, hardware-wallet disconnects and watchtower or backup split-brain, and missing HD derivation or `pk_seed` reuse across outputs.
