---
id: "FND-000153"
type: "finding"
title: "The node accepts -testp2mrtripwirekey on mainnet, unlike -testactivationheight and -vbparams, and reports a Tripwire the operator can spend"
summary: "At the node pin, -testp2mrtripwirekey is read by HandleDeploymentArgs for every chain, mainnet included, but the mainnet guard in init.cpp rejects only -testactivationheight and -vbparams. On mainnet the key replaces the Tripwire script, which getp2mrtripwireinfo reports. No consensus effect today."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-11"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/chainparams.cpp"
    blob: "bd45bd37a4cd259f6d081c286c6cfaf9fe4b66a7"
    lines: "48-54"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/chainparams.cpp#L48-L54"
  - pin: "PIN-R1-net-node"
    path: "src/chainparams.cpp"
    blob: "bd45bd37a4cd259f6d081c286c6cfaf9fe4b66a7"
    lines: "96-99"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/chainparams.cpp#L96-L99"
  - pin: "PIN-R1-net-node"
    path: "src/kernel/chainparams.cpp"
    blob: "485b51301810b5da4cb362e265fe582821df3d91"
    lines: "78-81"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/kernel/chainparams.cpp#L78-L81"
  - pin: "PIN-R1-net-node"
    path: "src/rpc/blockchain.cpp"
    blob: "4a38e20869ca21293f7144323812c437bd57dd5d"
    lines: "1620-1636"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/rpc/blockchain.cpp#L1620-L1636"
links:
  - type: "about"
    target: "PIN-R1-net-node"
finding_type: "sec"
claim: "Under the condition that a mainnet node is started with -testp2mrtripwirekey=<key> (a test-only, debug-only option), the node at d8b78453 accepts it. ReadMainNetArgs calls HandleDeploymentArgs (src/chainparams.cpp L96-99), which parses the key (L48-54), and CMainParams applies it through ApplyDeploymentOptions, replacing consensus.p2mr_tripwire_script (src/kernel/chainparams.cpp L78-81, L147). The mainnet guard in src/init.cpp (L1185-1192, 'Prevent setting deployment parameters on mainnet') rejects -testactivationheight and -vbparams but not this option, although it is a deployment option of the same kind, read in the same function. getp2mrtripwireinfo then reports the substituted script and its address as the mainnet Tripwire (src/rpc/blockchain.cpp L1620-1636). P2MR cannot activate on mainnet today, so the Tripwire has no consensus effect there."
targets: ["PIN-R1-net-node"]
claimed_severity: "low"
severity_argument: "No plausible path to a broken property today: P2MR's mainnet height is the maximum and the only override (-testactivationheight) is refused on mainnet, so the Tripwire script is never consulted by mainnet consensus. The defect is a missing defence-in-depth guard (the low row): the option silently changes a consensus parameter on mainnet and makes an RPC report a Tripwire whose secret key the operator holds, contrary to the doc's statement that the Tripwire key has no known secret key. If this code were ever activated on mainnet unchanged, the option would split a node from the network; on SHRINCSNET it is intended."
assumptions:
  - "The guard at init.cpp L1185-1192 ('Prevent setting deployment parameters on mainnet') shows the intent that deployment options do not apply on mainnet."
  - "The option is meant for test networks, as doc/p2mr-pqc.md ('Running a signet with it') and its help text ('test-only') say."
evidence: "Reading only; nothing built or run. src/chainparams.cpp at d8b78453 (blob bd45bd37): HandleDeploymentArgs parses -testp2mrtripwirekey (L48-54); ReadMainNetArgs calls HandleDeploymentArgs (L96-99). src/kernel/chainparams.cpp (blob 485b5130): ApplyDeploymentOptions sets consensus.p2mr_tripwire_script from the option (L78-81), and CMainParams calls it (L147). src/init.cpp (blob f3b9ea17) L1185-1192: only -testactivationheight and -vbparams are refused on mainnet. src/chainparamsbase.cpp (blob 7d8e9526) L19 registers the option as test-only and debug-only, with no network restriction. src/rpc/blockchain.cpp (blob 4a38e208) L1620-1636 reports the consensus Tripwire script and address. doc/p2mr-pqc.md describes the option only for test networks."
finder_confidence: 0.85
prior_art: "Checked findings on main and open PRs for -testp2mrtripwirekey and Tripwire key options: none."
task: "TASK-000400"
lease: "LSE-000217"
---

# The node accepts -testp2mrtripwirekey on mainnet, unlike -testactivationheight and -vbparams, and reports a Tripwire the operator can spend

## Claim

The node's three test-only deployment options are all read in `HandleDeploymentArgs`, which runs for every chain:

| Option | Effect | Refused on mainnet (`init.cpp` L1185-1192) |
|:--|:--|:--|
| `-testactivationheight` | Buried deployment heights, including `p2mr` | yes |
| `-vbparams` | Version-bits parameters | yes |
| `-testp2mrtripwirekey` | Replaces the Tripwire script | **no** |

On mainnet, `ReadMainNetArgs` (L96-99) passes the option through, and `CMainParams` applies it, replacing
`consensus.p2mr_tripwire_script` with a tree built on the given key. `getp2mrtripwireinfo` then reports that script
and its address as the Tripwire.

## Effect today

- **No consensus effect.** On mainnet, P2MR's activation height is the maximum, and `-testactivationheight`, the
  only way to change it, is refused. The Tripwire script is consulted only when P2MR is active.
- **A misleading RPC.** The node presents, as the mainnet Tripwire, an output whose key the operator holds. The
  doc describes the real Tripwire key as one "with no known secret key".
- **A latent split.** If this code reached a mainnet activation unchanged, a node started with the option would
  apply a different Tripwire from its peers.

## Suggested resolution

Add `-testp2mrtripwirekey` to the mainnet guard in `init.cpp`, next to `-testactivationheight` and `-vbparams`. Or stop calling `HandleDeploymentArgs` from `ReadMainNetArgs`.

## Not claimed

- **No effect on SHRINCSNET or other test networks.** The option is intended there, and the doc warns to set it
  on all nodes or none.
- **No effect on mainnet consensus today.**
