---
id: "COD-net-node-p2mr-deployment-options"
type: "code-location"
title: "P2MR activation height and Tripwire script in chain parameters"
summary: "Signet and regtest pass deployment options to a shared helper. It always builds the Tripwire script, but writes P2MRHeight only for a matching buried deployment entry."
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
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "78-111"
    symbol: "CChainParams::ApplyDeploymentOptions"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L78-L111"
  - pin: "PIN-R1-net-node"
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "535-535"
    symbol: "SigNetParams::SigNetParams"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L535-L535"
  - pin: "PIN-R1-net-node"
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "637-637"
    symbol: "CRegTestParams::CRegTestParams"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L637-L637"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-p2mr-helpers"
---

# P2MR activation height and Tripwire script in chain parameters

The two settings take different paths through `ApplyDeploymentOptions`:

- Before reading any activation heights, the helper selects `p2mr_tripwire_key` if supplied or
  `P2MR_TRIPWIRE_NUMS_KEY` otherwise. It calls `GetP2MRTripwireScript` and stores the resulting bytes
  in `consensus.p2mr_tripwire_script`. The script construction itself is in `COD-net-node-p2mr-helpers`.
- In the `activation_heights` loop, the `DEPLOYMENT_P2MR` case assigns `consensus.P2MRHeight`.
  With no such entry the helper leaves that member alone. The later loop over version-bit parameters
  updates `vDeployments` instead.

Both constructors pass `dep_opts`. These call sites show where options take effect, not which options
an operator supplied. In particular, the presence of a script does not establish an activation height.

Source: `shrincsnet/bitcoin-dev` at `PIN-R1-net-node` (as deployed). This is node-specific behavior,
not an algorithm in the SHRINCS draft targeted by the verifier (`f6ec72b`).
