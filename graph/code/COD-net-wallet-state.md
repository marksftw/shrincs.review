---
id: "COD-net-wallet-state"
type: "code-location"
title: "Wallet counter eligibility and the StateStore contract"
summary: "StateStore separates reading a counter from consuming it. KeyState checks both the current and successor positions against the tree. MemoryStateStore applies these transitions without persistence."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "27-81"
    symbol: "KeyState; StateStore"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L27-L81"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "120-171"
    symbol: "MemoryStateStore"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L120-L171"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-on-managing-state"
    note: "Counter lifecycle and exhaustion; the memory backend is process-local."
license: "MIT"
---

# Wallet counter eligibility and the StateStore contract

In `src/shrincs/state.rs`, an absent entry and an exhausted entry both yield no
counter, but only the former admits registration. `MemoryStateStore` starts a
registered public key at zero. Explicit exhaustion inserts an exhausted entry
even if the key was absent.

`usable_counter` asks the tree for a position at the current index. On a
successful reservation the memory store replaces that index **before** returning
it. `KeyState::after` checks addition for overflow and asks whether the successor
has a position. Failure of either check exhausts the entry without withholding
the last usable counter. The tree, not this store, maps indices to leaves.

The trait assigns persistence to the backend. The in-memory map only models the
transitions for the lifetime of the store; the file backend has a separate write path.
