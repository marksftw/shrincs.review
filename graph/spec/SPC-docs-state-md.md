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
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "docs/state.md"
    blob: "67ab237bca8c7b68ae73153e3ab4020737dc9e9d"
    lines: "1-199"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/docs/state.md#L1-L199"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
    note: "companion document of SHRINCS.md, see ADR 3003; the link crosses baselines: this node is pinned at R1 (PIN-R1-bip), the target is the historic R0 root (PIN-R0-bip)"
  - type: "depends-on"
    target: "SPC-on-managing-state"
    note: "elaborates the normative state rules; On Managing State points here"
license: "MIT"
---

# docs/state.md

State-management guidance for callers, pinned with the BIP draft. At R1 (`PIN-R1-bip`, commit `4a01ad55578d`) its blob is `67ab237bca8c7b68ae73153e3ab4020737dc9e9d` (199 lines), checked on 2026-12-11. Changes since R0 (blob `f6d04a55a5ac84b30b375ad69a4ae695de3d8194`): the Remote Media mitigation (line 171) now cites footnote `[^authenc]`, which R0 cited as `[^hmac]` with no matching definition, and one sentence under Fresh Addresses (line 181) is reworded. No guidance changed. The file carries no license statement of its own, so quotations are limited to 50 words each and 150 per node.

In launch scope (01 §3.5): Replace-By-Fee bumps, PSBT multi-round signing retries, hardware-wallet disconnects and watchtower or backup split-brain, and missing HD derivation or `pk_seed` reuse across outputs.
