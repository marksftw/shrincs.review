---
id: "COD-net-node-p2mr-policy"
type: "code-location"
title: "Native P2MR witness standardness before script execution"
summary: "When the pool requires standardness, MemPoolAccept calls IsWitnessStandard on transactions with witness data. Its native P2MR branch rejects annexes and limits each ECC leaf argument to 197 bytes."
authors: [255730659, 269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
  subagents:
    - tool: "Claude Code"
      model: "claude-opus-5-5"
      role: "Review of witness argument measurement"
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
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.h"
    blob: "a852f6290f7189660cb31a3e8ad2690700d4e897"
    lines: "134-137"
    symbol: "MAX_STANDARD_P2MR_ECC_STACK_ITEM_SIZE"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.h#L134-L137"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-standardness"
    note: "For the 197-byte rule in lines 214–217, IsWitnessStandard measures the ECC witness arguments left after removing the script and control block. It rejects annexes separately."
  - type: "cites"
    target: "COD-net-node-p2mr-witness"
    note: "Interpreter counterpart, separate from the mempool standardness check."
---

# Native P2MR witness standardness before script execution

`PreChecks` asks for this check when the transaction has witness data and the pool requires standardness.
`IsWitnessStandard` skips coinbase transactions and inputs without witness data. It tracks whether the
program came from a P2SH redeem script. Only a native version 2 program of 32 bytes enters the P2MR branch.

With at least three items, a nonempty last item beginning with the annex tag makes the witness nonstandard.
With at least two, the function sets aside the control block and script and rejects an empty control block.
If the masked leaf byte selects ECC, it compares each remaining argument with
`MAX_STANDARD_P2MR_ECC_STACK_ITEM_SIZE`. The header sets this to 197 bytes, the size of the
largest ECC hybrid signature with its hash type (64 + 132 + 1). An argument of exactly 197 bytes
passes this size check. The script and control block are already out of the span being measured.
The interpreter checks the Merkle commitment separately.

## Method

`claude-opus-5-5` questioned which elements the draft said the node measures. I checked
the two removals and the loop in `policy.cpp` against `policy.h` and made the scope of
the witness argument check explicit.
