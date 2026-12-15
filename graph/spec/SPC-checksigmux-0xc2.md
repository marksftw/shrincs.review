---
id: "SPC-checksigmux-0xc2"
type: "spec-section"
title: "CHECKSIGMUX: tapscript leaf version 0xc2"
summary: "Draft tapscript leaf version 0xc2 that dispatches on a scheme flag byte. No SHRINCS flag is assigned yet. DoS cost, ctx binding and key-path exposure are in launch scope."
authors: [6456095, 3104223]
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
  - pin: "PIN-R0-csm"
    path: "leaf-version-0xc2.mediawiki"
    lines: "1-309"
    permalink: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki#L1-L309"
links:
  - type: "part-of"
    target: "SPC-checksigmux"
license: "MIT"
---

# Leaf version 0xc2

In launch review scope (01 §3.5, Q-B2): worst-case SHA-256 work per witness unit when invalid 548 to 5,778 byte witnesses are charged only after verification, whether the signature context is normatively bound to the sighash, and the quantum exposure of a P2TR key path compared with script-only outputs. Blob ID not recorded in docs/02 (unverified).

- Location: `leaf-version-0xc2.mediawiki` lines 1-309 at R0 (whole file).
