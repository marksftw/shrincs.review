---
id: "COD-net-node-rpc-tripwire"
type: "code-location"
title: "Tripwire configuration and chain state in getp2mrtripwireinfo"
summary: "The no-argument RPC reads the consensus script, next-block P2MR status and active coins view. Only an unspent marker adds a height to the result."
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
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "1602-1639"
    symbol: "getp2mrtripwireinfo"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L1602-L1639"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "3725-3725"
    symbol: "RegisterBlockchainRPCCommands"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L3725-L3725"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-p2mr-deployment-options"
  - type: "cites"
    target: "COD-net-node-p2mr-helpers"
  - type: "cites"
    target: "COD-net-node-rpc-deployment"
---

# Tripwire configuration and chain state in getp2mrtripwireinfo

`getp2mrtripwireinfo` reads three sources under `cs_main`:

| Result | Source |
| --- | --- |
| `scriptPubKey`, `address` | The handler reconstructs a script from `p2mr_tripwire_script`, formats it as hex and encodes the destination extracted from that same script. |
| `active` | `DeploymentActiveAfter` evaluates P2MR after the active tip. Unlike `getdeploymentinfo`, this call takes no block selector. |
| `tripped`, `height` | `CoinsTip().AccessCoin` looks up the outpoint returned by `GetP2MRTripwireMarker`. An unspent coin gives `true` and its `nHeight`; otherwise the result has `false` and no `height` field. |

The marker lookup does not branch on `active`. Its height describes the recorded trip, not the
configured activation of P2MR. This handler reads the marker; it does not create it.

Source: `shrincsnet/bitcoin-dev` at `PIN-R1-net-node` (as deployed). This is node-specific behavior,
not an algorithm in the SHRINCS draft targeted by the verifier (`f6ec72b`).
