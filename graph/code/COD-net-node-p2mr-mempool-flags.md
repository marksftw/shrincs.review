---
id: "COD-net-node-p2mr-mempool-flags"
type: "code-location"
title: "P2MR flags in the two mempool script checks"
summary: "PolicyScriptChecks augments standard flags with the P2MR bits from the chain tip. ConsensusScriptChecks starts with the full tip flags. Both consult CoinsTip for the Tripwire marker when P2MR is active."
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
    lines: "1130-1157"
    symbol: "MemPoolAccept::PolicyScriptChecks"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L1130-L1157"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "1159-1193"
    symbol: "MemPoolAccept::ConsensusScriptChecks"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L1159-L1193"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "439-441"
    symbol: "CheckInputsFromMempoolAndCache"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L439-L441"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "1386-1397"
    symbol: "MemPoolAccept::AcceptSingleTransactionInternal"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L1386-L1397"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "1542-1567"
    symbol: "MemPoolAccept::AcceptMultipleTransactionsInternal"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L1542-L1567"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "1256-1271"
    symbol: "MemPoolAccept::SubmitPackage"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L1256-L1271"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.h"
    blob: "a852f6290f7189660cb31a3e8ad2690700d4e897"
    lines: "118-131"
    symbol: "STANDARD_SCRIPT_VERIFY_FLAGS"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.h#L118-L131"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.h"
    blob: "a852f6290f7189660cb31a3e8ad2690700d4e897"
    lines: "139-143"
    symbol: "P2MR_SCRIPT_VERIFY_FLAGS"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.h#L139-L143"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-tripwire"
    note: "Both admission checks use the marker at the active tip to set the ECC restriction for new arrivals (lines 208–210 and 240–242)."
  - type: "implements"
    target: "SPC-net-node-p2mr-standardness"
    note: "Before activation, the policy pass retains the standard rule discouraging unrecognized witness programs. This covers the spend rule in lines 219–220."
  - type: "depends-on"
    target: "COD-net-node-p2mr-block-flags"
    note: "Both passes call GetBlockScriptFlags with the active tip."
  - type: "depends-on"
    target: "COD-net-node-tripwire-marker"
    note: "Both passes query IsP2MRTripwireTripped against CoinsTip."
  - type: "cites"
    target: "COD-net-node-p2mr-policy"
    note: "The earlier witness standardness check is distinct from PolicyScriptChecks."
  - type: "cites"
    target: "COD-net-node-p2mr-witness"
    note: "VerifyWitnessProgram consumes the flags for the native witness v2 program."
---

# P2MR flags in the two mempool script checks

The two passes use the same chain tip but construct different flag sets:

- `PolicyScriptChecks` masks the tip flags with `P2MR_SCRIPT_VERIFY_FLAGS` and combines those bits with
  the standard flags. It calls `CheckInputScripts` without requesting storage of the full script result.
- `ConsensusScriptChecks` takes the tip flags without that mask. Its call through
  `CheckInputsFromMempoolAndCache` requests storage of both signature and full script results.

Before activation, the policy pass includes `SCRIPT_VERIFY_DISCOURAGE_UPGRADABLE_WITNESS_PROGRAM`
and lacks `SCRIPT_VERIFY_P2MR`. The interpreter therefore treats a native P2MR spend as nonstandard.
Once P2MR is active, each pass adds `SCRIPT_VERIFY_P2MR_ECC_DISABLED` if the chainstate has the
marker. These checks govern new arrivals. `ConnectTip` handles transactions already in the pool.

For a single transaction the two calls are adjacent, policy first, before the test-accept return.
For multiple transactions the policy loop precedes the test-accept return; the consensus pass is in
`SubmitPackage`, which the test-only path does not enter.

Source: `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, as deployed; SHRINCS spec window `f6ec72b`).
