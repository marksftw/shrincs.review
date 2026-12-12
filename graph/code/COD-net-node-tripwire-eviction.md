---
id: "COD-net-node-tripwire-eviction"
type: "code-location"
title: "Mempool cleanup at the Tripwire block height"
summary: "After connecting a block, ConnectTip checks whether the Tripwire marker belongs to the new height. It collects possible ECC spends from the remaining pool, then requests recursive removal for each candidate."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "3090-3111"
    symbol: "Chainstate::ConnectTip: connect and flush overlay"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L3090-L3111"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "3128-3146"
    symbol: "Chainstate::ConnectTip: mempool cleanup and tip update"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L3128-L3146"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "depends-on"
    target: "COD-net-node-p2mr-helpers"
    note: "GetP2MRTripwireMarker identifies the coin and MaySpendP2MREccLeaf selects candidates."
  - type: "depends-on"
    target: "COD-net-node-tripwire-marker"
    note: "The marker height records the block that caused the transition."
  - type: "cites"
    target: "COD-net-node-p2mr-mempool-flags"
    note: "Admission of new transactions uses script flags rather than this scan."
---

# Mempool cleanup at the Tripwire block height

On a successful `ConnectBlock`, `ConnectTip` flushes the overlay. With a mempool attached it first
removes block transactions and conflicts through the ordinary block path. The additional scan runs
only if `CoinsTip` has an unspent marker whose height equals the index being connected. A marker
from an earlier height does not trigger that scan again.

The first loop collects shared transaction references for entries selected by `MaySpendP2MREccLeaf`.
The second calls `removeRecursive` with reason `CONFLICT` for each collected transaction, before
`m_chain.SetTip`. This is a candidate filter for existing entries, not another execution of the scripts.

Source: `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, as deployed; SHRINCS spec window `f6ec72b`).
