---
id: "COD-net-node-rpc-deployment"
type: "code-location"
title: "P2MR in getdeploymentinfo: selected block and next block"
summary: "getdeploymentinfo reports script flags for the selected block. Its buried P2MR entry, when enabled, pairs the configured height with activation evaluated after that block."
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
    lines: "1331-1344"
    symbol: "SoftForkDescPushBack (BuriedDeployment)"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L1331-L1344"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "1535-1546"
    symbol: "DeploymentInfo"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L1535-L1546"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "1549-1600"
    symbol: "getdeploymentinfo"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L1549-L1600"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "3724-3724"
    symbol: "RegisterBlockchainRPCCommands"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L3724-L3724"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-p2mr-deployment-options"
---

# P2MR in getdeploymentinfo: selected block and next block

The optional `blockhash` selects an index by hash. Without it the handler uses the active tip.
The response's top-level `hash`, `height` and `script_flags` refer to that index; flag names come
from `GetBlockScriptFlags` for the block itself.

`DeploymentInfo` passes the same index and `DEPLOYMENT_P2MR` to the buried deployment overload.
If `DeploymentEnabled` is false the helper adds no entry. Otherwise it uses `DeploymentName` as the
key and reports `type` as `buried`, `height` from `DeploymentHeight` and `active` from
`DeploymentActiveAfter`. Thus the nested height is the rule's activation height, not the queried
height, and the boolean describes the following block. This path does not assemble BIP9 statistics.

Source: `shrincsnet/bitcoin-dev` at `PIN-R1-net-node` (as deployed). This is node-specific behavior,
not an algorithm in the SHRINCS draft targeted by the verifier (`f6ec72b`).
