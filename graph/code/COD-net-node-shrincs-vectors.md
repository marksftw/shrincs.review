---
id: "COD-net-node-shrincs-vectors"
type: "code-location"
title: "Direct SHRINCS verification vectors"
summary: "The reference reader checks 41 rows against a Boolean result. Each row supplies its own context. Additional checks derived from valid rows live in the reader."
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
    path: "src/test/data/shrincs_vectors.json"
    blob: "29175c1f53f024838b0aced093c51f31e63813f2"
    lines: "1-330"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/shrincs_vectors.json#L1-L330"
  - pin: "PIN-R1-net-node"
    path: "src/test/shrincs_tests.cpp"
    blob: "bc8be2776216150bb0bb89a104c2d6bdd895706e"
    lines: "23-76"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/shrincs_tests.cpp#L23-L76"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-contexts"
---

# Direct SHRINCS verification vectors

The 41 rows supply a public key, message, context and signature to `shrincs::Verify`. The reader compares its return value with `valid` at lines 28–33. The four context lengths in the fixture are 0, 1, 10 and 255 bytes.

| First signature byte | Expected true | Expected false |
| --- | ---: | ---: |
| `ff` | 7 | 4 |
| Other | 22 | 8 |

These counts group the stored bytes by the dispatch indicator described in `COD-net-node-shrincs-verify`. They count fixture expectations only. After checking each row, the reader continues with additional assertions for the 29 positive rows. The separate `malformed_input` case has no entries in this file.

The mapping follows the node at `PIN-R1-net-node` (spec revision `f6ec72b`). The R1 section links identify the corresponding topics without asserting conformance to the later specification.
