---
id: "COD-net-node-p2mr-script-tests"
type: "code-location"
title: "P2MR script verdicts and destination round trips (bitcoin-dev)"
summary: "The script vector reader compares input zero under six flag combinations. Separate consensus and policy fields describe active P2MR spends. The address case checks the witness-v2 destination codec."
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
    path: "src/test/p2mr_tests.cpp"
    blob: "ca0e2ed550a0428f227bc8214aacd1a8085b41d5"
    lines: "37-105"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/p2mr_tests.cpp#L37-L105"
  - pin: "PIN-R1-net-node"
    path: "src/test/p2mr_tests.cpp"
    blob: "ca0e2ed550a0428f227bc8214aacd1a8085b41d5"
    lines: "234-253"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/p2mr_tests.cpp#L234-L253"
  - pin: "PIN-R1-net-node"
    path: "src/test/data/p2mr_script_vectors.json"
    blob: "4e357b50574dc2e5c053ace195c1c0aa7d616b5c"
    lines: "1-1218"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/p2mr_script_vectors.json#L1-L1218"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-p2mr-witness"
  - type: "cites"
    target: "COD-net-node-p2mr-helpers"
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
---

# P2MR script verdicts and destination round trips (bitcoin-dev)

`ScriptResult` (39–48) checks input zero against one previous output. It compares the Boolean
result with the script status and returns either no value or the error text. `OptionalString`
turns a JSON null into the same success representation.

`script_vectors` (61–105) applies these expectations to `p2mr_script_vectors.json`:

| Flags relative to the test's base sets | Expected result |
| --- | --- |
| Consensus without P2MR | Success |
| Consensus with ECC disabled but without P2MR | Success |
| Standard without P2MR | Discouraged upgradable witness program |
| Consensus with P2MR | `error` |
| Standard with P2MR | `standard_error` |
| Consensus with P2MR and ECC disabled | ECC-disabled error for `ecc` rows, otherwise `error` |

Of 152 rows, 46 have a null `error`; 11 of those have a non-null `standard_error`. The 49 rows
marked `ecc` also require a positive `MaySpendP2MREccLeaf` result. The test floors are 80 rows,
25 expected consensus successes and 20 ECC rows, not exact fixture counts.

The loop converts each previous output script to a destination and back. `address` (234–253)
instead starts from a BIP 360 address, checks a 34-byte version-2 script, then encodes the
extracted destination. A 20-byte version-2 program is classified as unknown.

These are deployed P2MR rules. The CHECKSIGMUX draft concerns a tapscript leaf, not this
witness-v2 flag matrix or address encoding.
