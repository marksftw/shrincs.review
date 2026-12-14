---
id: "SPC-net-node-p2mr-tripwire"
type: "spec-section"
title: "SHRINCSNET P2MR Tripwire"
summary: "The triggering block may still include ECC leaf spends. Connecting it records its height, prompts mempool cleanup and changes admission immediately. The restriction applies to later blocks on that branch. Disconnecting the triggering block removes the marker."
authors: [28019458, 269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
  subagents:
    - tool: "Claude Code"
      model: "claude-opus-5-5"
      role: "Review of the key definition and scope of the specification"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "184-210"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L184-L210"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "240-242"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L240-L242"
links:
  - type: "part-of"
    target: "PIN-R1-net-node"
license: "MIT"
---

# SHRINCSNET P2MR Tripwire

The documented Tripwire output commits to two identical ECC leaves. Each checks a
signature against the same x-only P-521 key with no known secret. The document derives
its x-coordinate with SHA-512 and records zero as the first successful counter.

Once P2MR is active, the trigger is a **spend** of an output with the Tripwire script.
Creating an output with that script leaves the rule unchanged.

Let `H` be the height of the first block that triggers the Tripwire.

| Chain event | Effect on the ECC leaf |
| --- | --- |
| Validate block `H` | ECC leaf spends remain eligible throughout the block, including after the triggering transaction. |
| Connect block `H` | The node records `H` in an unspendable marker coin in the UTXO set. The mempool responds immediately. |
| Validate block `H + 1` or a later descendant | The node rejects spends through the ECC leaf on this branch. |
| Disconnect block `H` | The node removes the marker. The replacement branch determines when the rule takes effect again. |

While `H` is the tip, the mempool already applies the restriction for `H + 1`. The node
screens existing entries and removes transactions that may spend through an ECC leaf.
The document names `P2MR_ECC_DISABLED` as the flag added for mempool checks and new blocks.

## Method

`claude-opus-5-5` flagged the missing key definition and an interpreter detail in the
draft. I checked the document at lines 186–199 and 240–242, added the key definition
and kept interpreter dispatch in the witness code record.
