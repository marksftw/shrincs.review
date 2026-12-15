---
id: "COD-net-node-p2mr-script-vectors"
type: "code-location"
title: "P2MR script vectors and their two expected results"
summary: "The script reader checks 152 transactions under consensus and standard flags. The first 23 rows label SHRINCS cases. The two result columns describe script execution, including any negation in the script."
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
    path: "src/test/data/p2mr_script_vectors.json"
    blob: "4e357b50574dc2e5c053ace195c1c0aa7d616b5c"
    lines: "1-1218"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/p2mr_script_vectors.json#L1-L1218"
  - pin: "PIN-R1-net-node"
    path: "src/test/p2mr_tests.cpp"
    blob: "ca0e2ed550a0428f227bc8214aacd1a8085b41d5"
    lines: "61-105"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/p2mr_tests.cpp#L61-L105"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
---

# P2MR script vectors and their two expected results

Each row pairs a transaction with its previous output. With P2MR enabled, lines 82–83 of the reader compare script results with `error` under consensus flags and `standard_error` under standard flags. A null field means the row expects success for that comparison.

| Consensus expectation | Standard expectation | Rows |
| --- | --- | ---: |
| Success | Success | 35 |
| Success | Error | 11 |
| Error | Error | 106 |

The first 23 rows (lines 2–185) carry SHRINCS labels, including stateful and stateless examples. Seven of those rows have a null `error`. The last three labels in that group describe negation, so the script result alone cannot serve as a Boolean SHRINCS verification result. The algorithms link applies to the SHRINCS component of those spends.

The mapping follows the node at `PIN-R1-net-node` (spec revision `f6ec72b`). The R1 section links identify the corresponding topics without asserting conformance to the later specification.
