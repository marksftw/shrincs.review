---
id: "COD-net-node-tripwire-marker"
type: "code-location"
title: "Tripwire marker creation, lookup and disconnect"
summary: "ConnectBlock compares spent output scripts with the configured Tripwire script before updating coins. A match schedules one marker for the block. IsP2MRTripwireTripped reads it; DisconnectBlock removes it at the recorded height."
authors: [255730659, 269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2508-2518"
    symbol: "Chainstate::ConnectBlock: initial state"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2508-L2518"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2628-2648"
    symbol: "Chainstate::ConnectBlock: input scan and marker insertion"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2628-L2648"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2657-2671"
    symbol: "Chainstate::ConnectBlock, reward and queued check results"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2657-L2671"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "3090-3111"
    symbol: "Chainstate::ConnectTip, connect result and overlay flush"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L3090-L3111"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2253-2267"
    symbol: "Chainstate::DisconnectBlock; IsP2MRTripwireTripped"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2253-L2267"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-tripwire"
    note: "ConnectBlock records the first matching spend at its block height. DisconnectBlock removes the marker at that height (lines 196–199 and 206–208)."
  - type: "depends-on"
    target: "COD-net-node-p2mr-helpers"
    note: "GetP2MRTripwireMarker supplies the outpoint for all three operations."
---

# Tripwire marker creation, lookup and disconnect

`ConnectBlock` distinguishes a marker already in the input view from a match found in this block.
With P2MR active and neither condition yet true, it checks non-coinbase inputs before `UpdateCoins`.
It compares each referenced output’s script with the script from the consensus parameters.
The first match sets `trips_tripwire` and ends the search.

After the transaction loop, if the block state is still valid, a match adds a zero-value `OP_FALSE`
coin at the marker outpoint with the block’s height. At this point the marker exists in the supplied
view. The `fJustCheck` condition guards the log message. Reward and queued script checks can still
fail. `ConnectTip` flushes its overlay only after `ConnectBlock` returns success.

`IsP2MRTripwireTripped` checks whether the view has the coin. Undo also checks its height.
`DisconnectBlock` removes the unspent marker only when its height matches the block being
disconnected, before moving the view’s best-block pointer back.

Source: `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, as deployed; SHRINCS spec window `f6ec72b`).
