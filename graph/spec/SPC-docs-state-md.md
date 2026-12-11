---
id: "SPC-docs-state-md"
type: "spec-section"
title: "docs/state.md: caller state-management guidance"
summary: "Companion state-management guide in the BIP repository: storage, store-then-sign, offloading with packed or sparse state, redundancy, fresh addresses and compression. Bitcoin state reuse (RBF, PSBT retries, backup split-brain) is in launch scope."
authors: [6456095, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "docs/state.md"
    blob: "f6d04a55a5ac84b30b375ad69a4ae695de3d8194"
    lines: "1-199"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/docs/state.md#L1-L199"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
    note: "same pin (PIN-R0-bip); companion document, see ADR 3003"
  - type: "depends-on"
    target: "SPC-on-managing-state"
    note: "elaborates the normative state rules; On Managing State points here"
license: "MIT"
---

# docs/state.md

State-management guidance for callers, pinned with the BIP draft. Its blob is `f6d04a55a5ac84b30b375ad69a4ae695de3d8194` (199 lines), checked against the pinned commit on 2026-12-11. The file carries no license statement of its own, so quotations are limited to 50 words each and 150 per node.

In launch scope (01 §3.5): Replace-By-Fee bumps, PSBT multi-round signing retries, hardware-wallet disconnects and watchtower or backup split-brain, and missing HD derivation or `pk_seed` reuse across outputs.
