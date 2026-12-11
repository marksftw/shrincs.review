---
id: "COD-net-node-p2mr-checksignature"
type: "code-location"
title: "P2MR signature checking, single and hybrid keys (bitcoin-dev interpreter)"
summary: "CheckP2MRSignature: splits a P2MR signature into secp256k1, P-521 and SHRINCS parts by the key type, requires the trailing hash type for PQC keys, checks part sizes, then verifies weakest first, each part over the signature message followed by the weaker parts."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "1885-1977"
    symbol: "IsShrincsSignatureSize; GenericTransactionSignatureChecker::CheckP2MRSignature"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L1885-L1977"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-contexts"
license: "MIT"
---

# P2MR signature checking, single and hybrid keys (bitcoin-dev interpreter)

CheckP2MRSignature: splits a P2MR signature into secp256k1, P-521 and SHRINCS parts by the key type, requires the
trailing hash type for PQC keys, checks part sizes, then verifies weakest first, each part over the signature message
followed by the weaker parts.

The SHRINCS part must have a stateless or stateful length (`IsShrincsSignatureSize`), and its exact length is then
checked inside `shrincs::Verify` (`GRV-000007`). It is verified last, over the sighash followed by the secp256k1 and
P-521 signatures, with the empty SHRINCS context (`doc/p2mr-pqc.md`). For ECC keys the hash type stays optional, as in
BIP 342.

Location: `src/script/interpreter.cpp` lines 1885-1977 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`,
first party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words;
correctness is not judged here.
