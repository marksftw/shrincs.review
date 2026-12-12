---
id: "COD-net-node-p2mr-witness"
type: "code-location"
title: "P2MR witness-program verification (bitcoin-dev interpreter)"
summary: "The witness-version-2 branch of VerifyWitnessProgram and the P2MR Merkle-root helper: annex handling, control-block size and low-bit checks, root recomputation without an internal key, the unexecuted depth-zero case, and dispatch to the PQC (0xc2) and ECC (0xc4) leaf versions."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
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
    lines: "2242-2296"
    symbol: "VerifyWitnessProgram (witversion 2)"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L2242-L2296"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-spending"
  - type: "implements"
    target: "SPC-net-node-p2mr-tripwire"
license: "MIT"
---

# P2MR witness-program verification (bitcoin-dev interpreter)

The witness-version-2 branch of VerifyWitnessProgram and the P2MR Merkle-root helper: annex handling, control-block
size and low-bit checks, root recomputation without an internal key, the unexecuted depth-zero case, and dispatch to
the PQC (0xc2) and ECC (0xc4) leaf versions.

The ECC branch is refused once the Tripwire flag is set. Unknown leaf versions, and trees whose control block has no
path node, succeed without running the script, and policy discourages both (`GRV-000006`). A P2TR script path with
leaf 0xc2 goes through the witness-version-1 branch instead, where 0xc2 is still unknown (`GRV-000009`).

Location: `src/script/interpreter.cpp` lines 2146-2153; `src/script/interpreter.cpp` lines 2242-2296 of
`shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first party; spec window `f6ec72b`). Blobs as listed in the
pin record. Structural description in our own words; correctness is not judged here.
