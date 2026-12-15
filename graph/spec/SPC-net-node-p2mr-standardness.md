---
id: "SPC-net-node-p2mr-standardness"
type: "spec-section"
title: "P2MR witness relay policy and ECC argument sizes"
summary: "A P2MR payment is a standard output type at any height. The node document separates block validity from relay policy for spends, including the 197-byte relay threshold for ECC stack elements and the 520-byte limit for ordinary ECC execution."
authors: [269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
  subagents:
    - tool: "Codex"
      model: "gpt-6.3-astra"
      role: "Independent review of the relay and execution limits"
    - tool: "Claude Code"
      model: "claude-opus-5-5"
      role: "Review of block validity and the two ECC size limits"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "30-39"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L30-L39"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "46-54"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L46-L54"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "147-160"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L147-L160"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "212-220"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L212-L220"
links:
  - type: "part-of"
    target: "PIN-R1-net-node"
  - type: "depends-on"
    target: "SPC-net-node-p2mr-spending"
    note: "The witness layout identifies the arguments, script, control block and optional annex that relay policy examines."
---

# P2MR witness relay policy and ECC argument sizes

The output type is standard regardless of deployment. Before activation, a block can
include a spend of the version 2 output without enforcing its P2MR script. Standard
policy declines to relay that spend.

After activation, a spend with an annex, a single-leaf tree, an unknown leaf version,
an unknown public key type or `OP_SUCCESSx` can still be valid in a block. Each of those
features makes the spend nonstandard for relay. Other consensus requirements still apply.

The document uses the term *stack elements* for both ECC size rules. The witness layout
places the initial elements before the script, control block and optional annex.

| Rule | Limit per stack element | Documented scope |
| --- | ---: | --- |
| Standard relay policy | 197 bytes | ECC leaf spend, matching the largest signature in the ECC key table |
| Ordinary ECC script execution | 520 bytes | ECC leaf version |

## Method

An independent `gpt-6.3-astra` review of the draft and R1 sources questioned the scope of the
520-byte limit. I checked the P2MR document and the order of checks in `ExecuteWitnessScript`
and qualified the table to cover ordinary execution.

`claude-opus-5-5` compared the draft with the pinned document and flagged missing
block-validity context and a narrower interpretation of “stack elements”. I verified
lines 147–160 and 212–220 and kept the implementation detail in the code record.
