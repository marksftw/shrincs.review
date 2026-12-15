---
id: "COD-net-node-p2mr-tripwire-tests"
type: "code-location"
title: "P2MR Tripwire defaults and ECC witness examples (bitcoin-dev)"
summary: "The Tripwire test reconstructs the P-521 key and two-leaf commitment, then checks local chain defaults and marker fields. Synthetic witness stacks exercise the ECC probe independently of script verification."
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
    lines: "255-309"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/p2mr_tests.cpp#L255-L309"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-p2mr-helpers"
  - type: "cites"
    target: "COD-net-node-p521-schnorr"
  - type: "cites"
    target: "COD-net-node-p2mr-script-tests"
---

# P2MR Tripwire defaults and ECC witness examples (bitcoin-dev)

`tripwire` (255–287) hashes a fixed tag and a one-byte counter with SHA-512, leaving two
leading zero bytes in the candidate key. It compares the first candidate accepted by
`p521::IsValidPubKey` with the node's NUMS key. The expected script is 34 bytes and starts
with the version-2 opcode. The test creates local main, testnet4, signet and regtest parameters
and checks that each has this script and the maximum integer activation height. These are
constructor defaults, not observations about running networks.

The root check uses the same ECC leaf hash as both the starting hash and its sibling, then
compares the result with the script after its first two bytes. The marker assertions check
index zero and a non-null hash, not an actual change to the UTXO set.

`may_spend_ecc_leaf` (289–309) builds one input. The probe accepts the one-byte and 65-byte
ECC control examples and still accepts the latter with an annex. It returns false for an empty
stack, a PQC control byte, a 64-byte control example and a lone stack item. This checks witness
shape, not spend validity. The Tripwire and probe are node-specific, not SHRINCS algorithms.
