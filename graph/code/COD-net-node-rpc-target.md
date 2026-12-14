---
id: "COD-net-node-rpc-target"
type: "code-location"
title: "Block and chain RPC target fields"
summary: "The JSON block helpers pass the requested block index and consensus limit to GetTarget. Chain information uses the active tip, while getchainstates computes the field separately for each available tip."
authors: [2414177]
agent:
  tool: "Buzz"
  model: "GPT-6"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "197-218"
    symbol: "blockheaderToJSON"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L197-L218"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "245-247"
    symbol: "blockToJSON"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L245-L247"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "701-709"
    symbol: "blockheaderToJSON"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L701-L709"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "902-920"
    symbol: "blockToJSON"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L902-L920"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "1453-1483"
    symbol: "GetTarget"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L1453-L1483"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "3662-3704"
    symbol: "GetTarget"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L3662-L3704"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "3710-3737"
    symbol: "getchainstates"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L3710-L3737"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-pow-params"
---

# Block and chain RPC target fields

The verbose getblockheader path passes the requested index and the consensus
limit to the header formatter. For positive verbosity, getblock uses the
same formatter through blockToJSON. The raw hex branches return earlier.
The formatter writes compact bits as eight hexadecimal digits and computes
the target field with GetTarget. Its separate tip argument participates in
the confirmation calculation.

getblockchaininfo takes the active tip. Its optional background validation
object includes work and progress but omits the target. To find the target
for each chainstate, getchainstates applies its formatter to the historical
state when present and then to the current state. A state without a tip
produces an empty object.

This entry covers the RPC call sites and field selection. The implementation
of GetTarget lies outside these two files. No SHRINCS algorithm is involved.
