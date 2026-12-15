---
id: "COD-net-node-p2mr-output-policy"
type: "code-location"
title: "P2MR output classification before and after activation"
summary: "Solver recognizes a 32-byte witness v2 program as a P2MR output. Its script type passes the standard output check at any deployment height. Spending the output also requires separate input, witness and script checks."
authors: [269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "804-808"
    symbol: "MemPoolAccept::PreChecks, output policy"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L804-L808"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "137-165"
    symbol: "IsStandardTx, output loop and dust policy"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L137-L165"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "80-98"
    symbol: "IsStandard"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L80-L98"
  - pin: "PIN-R1-net-node"
    path: "src/script/solver.cpp"
    blob: "2fa9f5d7dc0cdf23cebe77a416159173ddc718ef"
    lines: "155-182"
    symbol: "Solver, witness program types"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/solver.cpp#L155-L182"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "247-251"
    symbol: "WITNESS_V2_P2MR_SIZE"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L247-L251"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "894-904"
    symbol: "MemPoolAccept::PreChecks, input and witness policy"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L894-L904"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.cpp"
    blob: "5b73ce16ea5c0997fbb3f04a478d46bb83a5b9b1"
    lines: "226-241"
    symbol: "ValidateInputsStandardness, previous output classification"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.cpp#L226-L241"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-standardness"
    note: "The payment rule in the P2MR document (line 217) applies to the output script type regardless of deployment."
  - type: "cites"
    target: "COD-net-node-p2mr-mempool-flags"
    note: "The spending transaction encounters deployment-dependent flags during script checks."
---

# P2MR output classification before and after activation

When the pool requires standard transactions, `PreChecks` calls `IsStandardTx`. Its output
loop passes each script to `IsStandard`. The solver recognizes a witness v2 program of
32 bytes as `WITNESS_V2_P2MR` before reaching the generic unknown-witness case.
Neither the solver nor the output type check consults the activation height.

This establishes only that the output **type** is standard. The rest of the transaction
still has to satisfy other policy rules, including the dust check.

When a later transaction spends that output, `ValidateInputsStandardness` classifies the
previous script again. The recognized P2MR type passes the test for unknown witness programs.
Witness standardness and deployment-dependent script flags apply separately. This accounts for
the distinction between paying to a P2MR address and relaying a spend before activation.
