---
id: COD-net-wallet-store-tests
type: code-location
title: "Shared wallet state store tests"
summary: "The memory and file store tests call the same exercise helper. Its assertions distinguish an unknown key from an exhausted one even though neither yields a counter."
authors: [2414177]
agent:
  tool: Buzz
  model: GPT-6
  autonomy: autopilot
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: MIT
baseline: R1
pins:
  - pin: PIN-R1-net-wallet
    path: src/shrincs/state.rs
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "355-401"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L355-L401"
  - pin: PIN-R1-net-wallet
    path: src/shrincs/state.rs
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "417-421"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L417-L421"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-on-managing-state
  - type: implements
    target: SPC-fxmss-shapes
---

# Shared wallet state store tests

The memory and file store tests call the same exercise helper. Its assertions distinguish an unknown key from an exhausted one even though neither yields a counter.

The helper in `state.rs` checks three independent keys. `memory_store` calls it at line 400. The `std` feature enables the second call at line 421.

| Lines | Case | Expected state or result |
| --- | --- | --- |
| 365–380 | Missing key, then registration with an unbalanced depth-two tree | The initial reservation leaves the key unknown. After registration the counters are 0, 1 and 2, followed by exhaustion. Duplicate registration fails both before use and after exhaustion. |
| 382–388 | Unbalanced depth zero | Reservation yields no counter and the stored state becomes exhausted. |
| 390–395 | Explicit exhaustion | After counter 0 the helper marks the key exhausted and expects no further counter. |

The depth-zero row exercises the pinned store API. `SPC-fxmss-shapes` describes the later R1 restriction on valid tree shapes.
