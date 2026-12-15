---
id: "COD-flockroot-proof"
type: "code-location"
title: "Flock batch proof, circuit graph and trace builder (flockroot)"
summary: "Turns SHRINCS verifications into SHA-256 compression traces with wiring constraints, compiles them into a circuit graph, and proves and verifies batches with the external Flock prover under a Ligerito profile."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-flockroot"
    path: "src/proof.rs"
    lines: "1-1393"
    symbol: "prove_batch"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/proof.rs#L1-L1393"
  - pin: "PIN-R0-impl-flockroot"
    path: "src/circuit_graph.rs"
    lines: "1-1492"
    symbol: "CircuitGraph"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/circuit_graph.rs#L1-L1492"
  - pin: "PIN-R0-impl-flockroot"
    path: "src/trace.rs"
    lines: "1-872"
    symbol: "TraceResult"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/trace.rs#L1-L872"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
license: "MIT"
---

# Flock batch proof, circuit graph and trace builder (flockroot)

Turns SHRINCS verifications into SHA-256 compression traces with wiring constraints, compiles them into a circuit graph, and proves and verifies batches with the external Flock prover under a Ligerito profile.

Each statement is bounded to 4,096 compressions before graph allocation; Flock itself is an external dependency at a pinned commit.

Location: `src/proof.rs` lines 1-1393; `src/circuit_graph.rs` lines 1-1492; `src/trace.rs` lines 1-872 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/proof.rs` `088fe791…`, `src/circuit_graph.rs` `5c3ec072…`, `src/trace.rs` `6631d3c8…`. The pin record lists no paths, so the blobs are not in the pins.
