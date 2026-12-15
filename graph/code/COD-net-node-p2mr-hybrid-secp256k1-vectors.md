---
id: "COD-net-node-p2mr-hybrid-secp256k1-vectors"
type: "code-location"
title: "SHRINCS in the hybrid secp256k1 vectors"
summary: "The hybrid reader checks eight transactions. Four use a SHRINCS component with an empty context. The reader distinguishes the expected script result from the checks of individual signatures."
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
    path: "src/test/data/p2mr_hybrid_secp256k1_vectors.json"
    blob: "8edc966210718e40727c6b632dbd650adea97970"
    lines: "1-269"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/p2mr_hybrid_secp256k1_vectors.json#L1-L269"
  - pin: "PIN-R1-net-node"
    path: "src/test/p2mr_tests.cpp"
    blob: "ca0e2ed550a0428f227bc8214aacd1a8085b41d5"
    lines: "109-215"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/p2mr_tests.cpp#L109-L215"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-contexts"
---

# SHRINCS in the hybrid secp256k1 vectors

The file starts with shared keys and groups eight rows under `vectors`. The four PQC rows (lines 16–81 and 142–207) carry SHRINCS signatures. Two expect script success and two expect an error. The four ECC rows (lines 82–141 and 208–267) omit that component.

The reader compares the script result with `error` at lines 142–143. For each PQC row, including those with a script error, line 203 separately expects the SHRINCS signature to verify against the supplied component message with an empty context. Lines 205–212 compare the component messages with the expected chain only for successful rows. The spec links describe that component verification, while the transaction format belongs to the node.

The mapping follows the node at `PIN-R1-net-node` (spec revision `f6ec72b`). The R1 section links identify the corresponding topics without asserting conformance to the later specification.
