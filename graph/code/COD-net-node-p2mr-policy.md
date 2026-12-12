---
id: "COD-net-node-p2mr-policy"
type: "code-location"
title: "Native P2MR witness standardness before script execution"
summary: "MemPoolAccept calls IsWitnessStandard when standardness is required. Its native v2 branch checks the annex position and control block, then applies an item limit only to arguments of an ECC leaf."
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
    lines: "901-904"
    symbol: "MemPoolAccept::PreChecks"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L901-L904"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "265-306"
    symbol: "IsWitnessStandard: prevout and witness program"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L265-L306"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "321-341"
    symbol: "IsWitnessStandard: P2MR branch"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L321-L341"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-p2mr-witness"
    note: "Interpreter counterpart, separate from the mempool standardness check."
---

# Native P2MR witness standardness before script execution

`PreChecks` asks for this check when the transaction has witness data and the pool requires standardness.
`IsWitnessStandard` skips coinbase transactions and inputs without witness data. It tracks whether the
program came from a P2SH redeem script: only a native version 2 program of 32 bytes enters the P2MR branch.

With at least three items, a nonempty last item beginning with the annex tag makes the witness nonstandard.
With at least two, the function sets aside the control block and script and rejects an empty control block.
If the masked leaf byte selects ECC, it compares each remaining argument with
`MAX_STANDARD_P2MR_ECC_STACK_ITEM_SIZE`. This limit does not measure the script or control block.
The interpreter, not this policy branch, checks the Merkle commitment.

Source: `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, as deployed; SHRINCS spec window `f6ec72b`).
