---
id: "COD-net-node-shrincs-tests"
type: "code-location"
title: "SHRINCS verifier vectors and malformed inputs (bitcoin-dev)"
summary: "The node compares Verify with JSON verdicts, changes inputs on positive rows and separately samples malformed signatures. Positive and stateless counts come from fixture labels and sizes, not successful calls."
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
    path: "src/test/shrincs_tests.cpp"
    blob: "bc8be2776216150bb0bb89a104c2d6bdd895706e"
    lines: "17-92"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/shrincs_tests.cpp#L17-L92"
  - pin: "PIN-R1-net-node"
    path: "src/test/data/shrincs_vectors.json"
    blob: "29175c1f53f024838b0aced093c51f31e63813f2"
    lines: "1-330"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/shrincs_vectors.json#L1-L330"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-shrincs-verify"
  - type: "cites"
    target: "COD-net-node-shrincs-api"
  - type: "cites"
    target: "SPC-shrincs-algorithms"
  - type: "cites"
    target: "SPC-contexts"
---

# SHRINCS verifier vectors and malformed inputs (bitcoin-dev)

`reference_vectors` (23–76) decodes the key, message, context and signature from each row of
`shrincs_vectors.json`. It compares the result of `shrincs::Verify` with `valid`. That label also
selects the rows for further checks. Of 41 rows, 29 are marked valid and seven of those have
5,777-byte signatures. The test requires at least 25 positives and two stateless positives.

For each positive, the test changes one bit at each of the first 32 signature positions, then
samples every 97th byte for stateless signatures or every seventh otherwise. It also changes
each key byte in turn, shortens the key to 47 bytes, varies signature length and extends the
message. The context check appends a zero below the limit and changes the last byte at the limit.

`malformed_input` (78–92) uses synthetic inputs rather than the JSON. For eight indicator choices
it visits lengths one byte apart through 700, then 13 apart up to a bound of the maximum plus 20.
A separate call pairs a 256-byte context with a 548-byte signature and expects rejection.

These are expectations for the deployed verifier targeting `f6ec72b`. The R1 algorithm and context
links identify the corresponding rules, not a second implementation or a run against the R1 spec.
