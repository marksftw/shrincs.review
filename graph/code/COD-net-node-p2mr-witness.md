---
id: "COD-net-node-p2mr-witness"
type: "code-location"
title: "P2MR witness-program verification (bitcoin-dev interpreter)"
summary: "VerifyWitnessProgram checks the P2MR commitment, dispatches the leaf and applies the Tripwire flag to ECC execution. Standard relay policy also covers pre-activation spends, single-leaf trees, unknown leaf versions and OP_SUCCESSx."
authors: [23396902, 269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
  subagents:
    - tool: "Codex"
      model: "gpt-6.3-astra"
      role: "Independent review of witness citations and relay policy"
    - tool: "Claude Code"
      model: "claude-opus-5-5"
      role: "Review of the pre-activation witness rule"
created: "2026-12-11"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2146-2153"
    symbol: "ComputeP2MRMerkleRoot"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2146-L2153"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2242-2305"
    symbol: "VerifyWitnessProgram (witness v2 and fallback)"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2242-L2305"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2339-2351"
    symbol: "VerifyScript, native witness dispatch"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2339-L2351"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "375-386"
    symbol: "IsTapscriptLike and MaxScriptElementSize"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L375-L386"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2067-2100"
    symbol: "ExecuteWitnessScript, opcode policy and stack checks"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2067-L2100"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.cpp"
    blob: "2f3989308d270872db9e1c869b9084d232eb8925"
    lines: "2199-2241"
    symbol: "VerifyWitnessProgram, witness v1 comparison"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2199-L2241"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "247-262"
    symbol: "Witness sizes, tapscript leaf constant and P2MR control block sizes"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L247-L262"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.h"
    blob: "a852f6290f7189660cb31a3e8ad2690700d4e897"
    lines: "118-131"
    symbol: "STANDARD_SCRIPT_VERIFY_FLAGS"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.h#L118-L131"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-spending"
  - type: "implements"
    target: "SPC-net-node-p2mr-tripwire"
  - type: "implements"
    target: "SPC-net-node-p2mr-standardness"
    note: "The interpreter applies policy flags for single-leaf trees, unknown leaf versions, OP_SUCCESSx and pre-activation spends (P2MR document, lines 214–220)."
license: "MIT"
---

# P2MR witness-program verification (bitcoin-dev interpreter)

`VerifyScript` passes the flags to `VerifyWitnessProgram` for a native witness program.
The 32-byte v2 branch requires `SCRIPT_VERIFY_P2MR`. Before activation, such a spend reaches
the fallback at lines 2299–2305. Standard policy rejects it there. Without the policy flag
that discourages unknown witness programs, this fallback returns success.

With P2MR active, the interpreter handles the annex, checks the control block length and low
bit, and recomputes the committed root with `ComputeP2MRMerkleRoot`. After that check, the
depth-zero case (lines 2270–2277, `GRV-000006`) and unknown leaf versions (lines 2293–2296)
both skip execution. Standard policy rejects both cases.

For a nonzero path, the interpreter selects PQC (`0xc2`) or ECC (`0xc4`). The ECC branch
checks `SCRIPT_VERIFY_P2MR_ECC_DISABLED` before executing the leaf. The witness v1 branch
recognizes `0xc0` as tapscript and treats `0xc2` as unknown (lines 2199–2241, `GRV-000009`).

Both P2MR versions use the tapscript-style checks in `ExecuteWitnessScript`. The
`OP_SUCCESSx` scan comes before ordinary stack element size checks. Standard policy sets
`SCRIPT_VERIFY_DISCOURAGE_OP_SUCCESS` for that scan.

## Method

An independent `gpt-6.3-astra` review of the draft and pinned interpreter flagged missing evidence
for the witness v1 comparison and opcode policy. I checked both branches, the order of the
stack checks and the call from `VerifyScript` before extending the citations.

`claude-opus-5-5` flagged the missing block-validation outcome in the draft. I verified
both return paths at lines 2299–2305 and described the result of this check separately
from the validity of the whole transaction.
