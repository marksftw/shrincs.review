---
id: "COD-net-node-p2mr-sighash"
type: "code-location"
title: "P2MR signature message (bitcoin-dev interpreter)"
summary: "The P2MR cases of SignatureHashSchnorr: both P2MR leaf versions use the BIP 342 extension (ext_flag 1). key_version is the PQC key's type byte, or 0 or the hybrid bitmask for ECC keys, so a signature for one kind of key does not sign for another."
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
    lines: "1598-1630"
    symbol: "SignatureHashSchnorr (P2MR_PQC, P2MR_ECC cases)"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.cpp#L1598-L1630"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-checksigmux-0xc2"
license: "MIT"
---

# P2MR signature message (bitcoin-dev interpreter)

The P2MR cases of SignatureHashSchnorr: both P2MR leaf versions use the BIP 342 extension (ext_flag 1). key_version is
the PQC key's type byte, or 0 or the hybrid bitmask for ECC keys, so a signature for one kind of key does not sign for
another.

The leaf version is not mixed into the message separately. It is committed through the tapleaf hash, as in BIP 342.

Location: `src/script/interpreter.cpp` lines 1598-1630 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`,
first party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words;
correctness is not judged here.
