---
id: "COD-net-node-tripwire-eviction"
type: "code-location"
title: "Mempool cleanup at the Tripwire block height"
summary: "After connecting a block, ConnectTip checks whether the Tripwire marker belongs to the new height. It collects possible ECC spends from the remaining pool, then requests recursive removal for each candidate."
authors: [255730659, 269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
  subagents:
    - tool: "Claude Code"
      model: "claude-opus-5-5"
      role: "Review of the candidate selection description"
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
  - pin: "PIN-R1-net-node"
    path: "src/script/p2mr.h"
    blob: "af08dee53b6899c412acbb289552cfe5f2bb3c4f"
    lines: "53-58"
    symbol: "MaySpendP2MREccLeaf"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/p2mr.h#L53-L58"
  - pin: "PIN-R1-net-node"
    path: "src/script/p2mr.cpp"
    blob: "278cd0967b1820b5cfd21f2438c3ae7f04743952"
    lines: "45-58"
    symbol: "MaySpendP2MREccLeaf"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/p2mr.cpp#L45-L58"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "253-262"
    symbol: "TAPROOT_CONTROL_NODE_SIZE and P2MR_CONTROL_BASE_SIZE"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L253-L262"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-tripwire"
    note: "ConnectTip handles entries already in the pool when the triggering block connects (lines 208–210). It collects candidates before removing them."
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
The helper sets aside any annex and looks for a possible ECC control block. Its length test
checks only the form `1 + 32m` bytes. It also checks the masked leaf version. The header allows
false positives for this candidate selection. The second loop calls `removeRecursive` with
reason `CONFLICT` for each candidate before `m_chain.SetTip`.

## Method

`claude-opus-5-5` flagged the draft’s description of the length check. I checked the
remainder test in `p2mr.cpp` and the constants in `interpreter.h` and narrowed the wording.
