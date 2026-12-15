---
id: "COD-net-node-pow-params"
type: "code-location"
title: "Signet and regtest proof-of-work parameters"
summary: "SigNetParams and CRegTestParams each set a proof-of-work limit. Signet accepts a spacing option. Regtest fixes spacing and disables retargeting. Block and chain RPCs read the configured limit when displaying targets."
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
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "469-473"
    symbol: "SigNetParams"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L469-L473"
  - pin: "PIN-R1-net-node"
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "521-527"
    symbol: "powLimit"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L521-L527"
  - pin: "PIN-R1-net-node"
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "595-616"
    symbol: "CRegTestParams"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L595-L616"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "PIN-R1-net-node"
---

# Signet and regtest proof-of-work parameters

Signet sets a two-week target timespan and uses the supplied spacing or a
600-second default. It disables the minimum-difficulty exception and leaves
retargeting enabled. The constructor assigns the limit beginning with
`00000377ae` independently of the spacing option.

Regtest sets a one-day timespan and 600-second spacing. It allows minimum
difficulty blocks and disables retargeting. Its limit is 2^255 minus one.

These are parameter assignments in the pinned node. The companion RPC entry
traces where the node reads the limit for display. The SHRINCS signature
specification does not define these network parameters.
