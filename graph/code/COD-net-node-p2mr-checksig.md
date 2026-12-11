---
id: "COD-net-node-p2mr-checksig"
type: "code-location"
title: "P2MR CHECKSIG key types and budget (bitcoin-dev interpreter)"
summary: "The P2MR signature opcodes: size invariants as static_asserts, the element-size limit per sigversion, classification of a key as known, malformed or unknown (PQC type bitmask; ECC by length), the validation-weight debit, and the dispatch from EvalChecksig."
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
    lines: "362-455"
    symbol: "static_asserts; IsTapscriptLike; MaxScriptElementSize; GetP2MRKeyType; EvalChecksigP2MR"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L362-L455"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "502-518"
    symbol: "EvalChecksig"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L502-L518"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-checksigmux-0xc2"
license: "MIT"
---

# P2MR CHECKSIG key types and budget (bitcoin-dev interpreter)

The P2MR signature opcodes: size invariants as static_asserts, the element-size limit per sigversion, classification
of a key as known, malformed or unknown (PQC type bitmask; ECC by length), the validation-weight debit, and the
dispatch from EvalChecksig.

PQC keys of types 0x01, 0x03 and 0x07 are known and must have their exact size. Any other first byte is an unknown key
type, which succeeds for a non-empty signature and is non-standard. The budget is debited for every non-empty
signature before the key is classified, so unknown types also pay. That differs from the CHECKSIGMUX draft, which
charges only defined schemes after verification.

Location: `src/script/interpreter.cpp` lines 362-455; `src/script/interpreter.cpp` lines 502-518 of
`shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first party; spec window `f6ec72b`). Blobs as listed in the
pin record. Structural description in our own words; correctness is not judged here.
