---
id: "COD-rue-driver-keys-params"
type: "code-location"
title: "Keys, tree configuration and parameters (rue-shrincs)"
summary: "Key types and the tree configuration (balanced or unbalanced shape, depth, capacity, leaf for a counter), and the parameters and derived sizes of the pinned revision, each matching the same-named constant of the reference."
authors: [3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-rue"
    path: "driver/src/keys.rs"
    lines: "1-256"
    symbol: "TreeShape; TreeConfig; capacity; leaf_for_counter; PublicKey; SecretKey"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/keys.rs#L1-L256"
  - pin: "PIN-R0-impl-rue"
    path: "driver/src/params.rs"
    lines: "1-87"
    symbol: "parameters"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/params.rs#L1-L87"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-shrincs-keys"
  - type: "implements"
    target: "SPC-leaf-select"
  - type: "implements"
    target: "SPC-stateless-parameters"
license: "MIT"
---

# Keys, tree configuration and parameters (rue-shrincs)

Key types and the tree configuration (balanced or unbalanced shape, depth, capacity, leaf for a counter), and the parameters and derived sizes of the pinned revision, each matching the same-named constant of the reference.

Location: `driver/src/keys.rs` lines 1-256; `driver/src/params.rs` lines 1-87 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `driver/src/keys.rs` `53a5c865…`, `driver/src/params.rs` `66151fc5…`. The pin record lists no paths, so the blobs are not in the pins.
