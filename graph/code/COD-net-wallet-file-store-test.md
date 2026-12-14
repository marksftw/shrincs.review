---
id: COD-net-wallet-file-store-test
type: code-location
title: "File store tests for reopening and reservation errors"
summary: "The std-only file_store test tracks a fresh key across a clean reopen, a lock error and a corrupt state record. Its expected counters distinguish persistence from retry behavior."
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
    lines: "326-346"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L326-L346"
  - pin: PIN-R1-net-wallet
    path: src/shrincs/state.rs
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "417-454"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L417-L454"
links:
  - type: part-of
    target: IMP-net-wallet
  - type: implements
    target: SPC-on-managing-state
  - type: implements
    target: SPC-docs-state-md
---

# File store tests for reopening and reservation errors

The std-only file_store test tracks a fresh key across a clean reopen, a lock error and a corrupt state record. Its expected counters distinguish persistence from retry behavior.

After running the shared cases, `file_store` uses another key with a balanced depth-four tree. Lines 423–432 reserve 0 and 1, drop the store and open it again. The test checks both the saved `Next(2)` state and the next reservation of 2.

Lines 434–442 expect `Locked` while the lock exists and counter 3 after it is removed. Lines 444–453 expect `Corrupt` on an unreadable counter value. These assertions cover a clean reopen and specific errors. They do not simulate a process crash or simultaneous writers.
