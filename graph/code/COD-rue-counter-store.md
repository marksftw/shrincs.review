---
id: "COD-rue-counter-store"
type: "code-location"
title: "Durable counter management (rue-shrincs driver)"
summary: "Durable stateful-counter management: a counter-store trait with in-memory and file-backed (Unix) stores, a stateful signer built on a store, a policy for what to do when the leaves run out, and the choice of stateless randomness."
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
    path: "driver/src/counter.rs"
    lines: "1-247"
    symbol: "CounterStore; MemoryCounterStore; ExhaustionPolicy; StatelessRandomness; StatefulSigner"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/counter.rs#L1-L247"
  - pin: "PIN-R0-impl-rue"
    path: "driver/src/file_store.rs"
    lines: "1-326"
    symbol: "FileCounterStore"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/file_store.rs#L1-L326"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-on-managing-state"
license: "MIT"
---

# Durable counter management (rue-shrincs driver)

Durable stateful-counter management: a counter-store trait with in-memory and file-backed (Unix) stores, a stateful signer built on a store, a policy for what to do when the leaves run out, and the choice of stateless randomness.

Read only for structure; whether the file store's persistence order prevents reuse after a crash is not assessed here.

Location: `driver/src/counter.rs` lines 1-247; `driver/src/file_store.rs` lines 1-326 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `driver/src/counter.rs` `2eb1750c…`, `driver/src/file_store.rs` `968a407a…`. The pin record lists no paths, so the blobs are not in the pins.
