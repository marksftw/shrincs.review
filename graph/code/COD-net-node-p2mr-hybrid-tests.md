---
id: "COD-net-node-p2mr-hybrid-tests"
type: "code-location"
title: "Hybrid P2MR witness and message vectors (bitcoin-dev)"
summary: "The hybrid test checks whole spends, reconstructs witness fields and verifies each component even on rejected spends. Only rows expecting success must match the message chain. A separate case compares P-521 cache entries."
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
    lines: "107-232"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/p2mr_tests.cpp#L107-L232"
  - pin: "PIN-R1-net-node"
    path: "src/test/data/p2mr_hybrid_secp256k1_vectors.json"
    blob: "8edc966210718e40727c6b632dbd650adea97970"
    lines: "1-269"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/test/data/p2mr_hybrid_secp256k1_vectors.json#L1-L269"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "cites"
    target: "COD-net-node-p2mr-script-tests"
  - type: "cites"
    target: "COD-net-node-p2mr-sighash"
  - type: "cites"
    target: "COD-net-node-p2mr-checksignature"
  - type: "cites"
    target: "COD-net-node-shrincs-verify"
  - type: "cites"
    target: "SPC-shrincs-algorithms"
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
---

# Hybrid P2MR witness and message vectors (bitcoin-dev)

`hybrid_secp256k1_vectors` reads `p2mr_hybrid_secp256k1_vectors.json`. Each leaf version
(0xc2 PQC and 0xc4 ECC) has two expected successes and two expected errors. Unlike the general
script vectors, both active consensus and standard checks use the same `error` field. With ECC
disabled, only ECC rows substitute a fixed error. Two more passes use a shared signature cache
and compare success with the expected verdict, not a cache-hit counter (129–154). The test
requires at least four rows with no expected error (214).

The test builds the PQC key from the 0x07 tag, SHRINCS, P-521 and secp256k1. The ECC key keeps
only the last two components (113–127). It checks the three witness items against separate fields:
the leaf script and control block lead to the leaf hash and root checks (156–168), while the
signature uses the reverse component order and adds a hash-type byte for non-default types
(187–199). The input-zero sighash uses the selected key version, no annex and the sentinel
code-separator position (170–185).

Lines 200–212 distinguish two questions. Each component must verify against its supplied message,
including SHRINCS with empty context on PQC rows. Only a null `error` requires the secp256k1
message to equal the sighash, the P-521 message to append the secp256k1 signature to that hash,
and the SHRINCS message, when present, to append the P-521 signature as well.

`p521_signature_cache_entry` (217–232) holds the key and signature fixed. It compares entries
before and after extending a 32-byte message to 96 bytes, then before and after changing its last
byte. These checks describe the deployed node, not conformance to the CHECKSIGMUX draft. The
SHRINCS algorithm reference applies to the component verifier, not the spend as a whole.
