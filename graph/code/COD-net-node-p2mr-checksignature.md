---
id: "COD-net-node-p2mr-checksignature"
type: "code-location"
title: "P2MR signature checking, single and hybrid keys (bitcoin-dev interpreter)"
summary: "CheckP2MRSignature: splits a P2MR signature into secp256k1, P-521 and SHRINCS parts by the key type, requires the trailing hash type for PQC keys, checks part sizes, then verifies weakest first, each part over the signature message followed by the weaker parts."
authors: [23396902, 202880]
agent:
  tool: "codex"
  model: "gpt-6.3-astra"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "1878-1977"
    symbol: "GenericTransactionSignatureChecker::VerifyP521SchnorrSignature; IsShrincsSignatureSize; GenericTransactionSignatureChecker::CheckP2MRSignature"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L1878-L1977"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "264-319"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L264-L319"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-contexts"
  - type: "depends-on"
    target: "COD-net-node-p521-schnorr"
    note: "The generic VerifyP521SchnorrSignature wrapper forwards the assembled message, signature and key."
license: "MIT"
---

# P2MR signature checking, single and hybrid keys (bitcoin-dev interpreter)

CheckP2MRSignature: splits a P2MR signature into secp256k1, P-521 and SHRINCS parts by the key type, requires the
trailing hash type for PQC keys, checks part sizes, then verifies weakest first, each part over the signature message
followed by the weaker parts.

The P-521 message starts with the 32-byte signature hash `m`. When the key also includes
secp256k1, the checker verifies its 64-byte signature `k` and appends it to `m` (1957–1970).
The generic wrapper at 1878–1882 passes this message to `p521::VerifySchnorr` along with the
132-byte P-521 signature and 66-byte public key.

| P2MR leaf | Key selector (`interpreter.h` 264–319) | P-521 message | Bytes |
| --- | --- | --- | ---: |
| PQC `0xc2` | Type `0x03` | `m` | 32 |
| PQC `0xc2` | Type `0x07` | `m` followed by `k` | 96 |
| ECC `0xc4` | 66-byte key | `m` | 32 |
| ECC `0xc4` | 98-byte key | `m` followed by `k` | 96 |

PQC type `0x01` has only a SHRINCS key, so it skips the P-521 check.

The SHRINCS part must have a stateless or stateful length (`IsShrincsSignatureSize`), and its exact length is then
checked inside `shrincs::Verify` (`GRV-000007`). It is verified last, over the sighash followed by the secp256k1 and
P-521 signatures, with the empty SHRINCS context (`doc/p2mr-pqc.md`). For ECC keys the hash type stays optional, as in
BIP 342.

Location: `src/script/interpreter.cpp` lines 1878-1977 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`,
first party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words;
correctness is not judged here.
