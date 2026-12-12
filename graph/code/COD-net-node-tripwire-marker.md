---
id: "COD-net-node-tripwire-marker"
type: "code-location"
title: "Tripwire marker creation, lookup and disconnect"
summary: "ConnectBlock compares spent output scripts with the configured Tripwire script before updating coins. A match schedules one marker for the block. IsP2MRTripwireTripped reads it; DisconnectBlock removes it at the recorded height."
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
    lines: "2253-2267"
    symbol: "Chainstate::DisconnectBlock; IsP2MRTripwireTripped"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2253-L2267"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "depends-on"
    target: "COD-net-node-p2mr-helpers"
    note: "GetP2MRTripwireMarker supplies the outpoint for all three operations."
---

# Tripwire marker creation, lookup and disconnect

`ConnectBlock` distinguishes a marker already in the input view from a match found in this block.
With P2MR active and neither condition yet true, it looks up each non-coinbase input before `UpdateCoins`.
It compares the referenced output’s script, not a new output or the witness, with the script from the
consensus parameters. The first match sets `trips_tripwire` and ends the search.

After the transaction loop, if the block state is still valid, a match adds a zero-value `OP_FALSE` coin
at the marker outpoint with the block’s height. This is an update to the supplied view. The `fJustCheck`
condition here guards logging, not the insertion.

`IsP2MRTripwireTripped` asks only whether the view has the coin. Undo needs more information:
`DisconnectBlock` spends the unspent marker only when its height matches the block being disconnected,
before moving the view’s best-block pointer back.

Source: `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, as deployed; SHRINCS spec window `f6ec72b`).
