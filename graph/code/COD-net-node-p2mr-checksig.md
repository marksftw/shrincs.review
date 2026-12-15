---
id: "COD-net-node-p2mr-checksig"
type: "code-location"
title: "P2MR CHECKSIG key types and budget (bitcoin-dev interpreter)"
summary: "EvalChecksigP2MR debits validation weight for nonempty signatures before classifying keys. A recognized PQC type with the wrong length fails outright. For an unknown key type, standard policy applies a separate discouragement flag."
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
      role: "Independent review of standardness coverage"
    - tool: "Claude Code"
      model: "claude-opus-5-5"
      role: "Review of the CHECKSIGMUX citation"
created: "2026-12-11"
updated: "2026-12-12"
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
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "288-295"
    symbol: "P2MR PQC key types and sizes"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L288-L295"
  - pin: "PIN-R1-net-node"
    path: "src/script/interpreter.h"
    blob: "edd2912195585fd0d795dcefb7c6104d75c8eff9"
    lines: "314-316"
    symbol: "P2MR ECC key sizes"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/script/interpreter.h#L314-L316"
  - pin: "PIN-R1-net-node"
    path: "src/policy/policy.h"
    blob: "a852f6290f7189660cb31a3e8ad2690700d4e897"
    lines: "118-131"
    symbol: "STANDARD_SCRIPT_VERIFY_FLAGS"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/policy/policy.h#L118-L131"
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "293-298"
    symbol: "P2MR conventions shared with CHECKSIGMUX"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L293-L298"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-standardness"
    note: "The unknown-key policy in lines 214–216 applies when a P2MR signature opcode encounters an unknown key type."
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
    note: "The node follows the draft’s type-byte and hash-type conventions. Its PQC bitmask leaves 0x02 undefined as a standalone key type (P2MR document, lines 293–298)."
license: "MIT"
---

# P2MR CHECKSIG key types and budget (bitcoin-dev interpreter)

`EvalChecksig` routes both P2MR leaf versions to `EvalChecksigP2MR`. For each nonempty
signature the latter charges the validation budget before examining the public key.
An empty key fails separately.

- **PQC leaf.** The classifier checks the sizes of types `0x01`, `0x03` and `0x07`.
  A size mismatch for one of those types is malformed. Other type bytes are unknown.
- **ECC leaf.** The classifier recognizes lengths of 66 and 98 bytes. Other nonzero
  lengths are unknown.

Standard policy sets `SCRIPT_VERIFY_DISCOURAGE_UPGRADABLE_PUBKEYTYPE`, so the unknown
case returns a policy error. The malformed case returns a size error independently of this
flag. The node’s PQC type byte follows its own bitmask conventions, described in the
P2MR document at lines 293–298.

## Method

An independent `gpt-6.3-astra` review of the draft and R1 sources identified the missing link
for unknown keys. I checked the classification and policy branches in `interpreter.cpp`
against the flag set in `policy.h` and added the link.

`claude-opus-5-5` questioned the CHECKSIGMUX link and its document pin in the draft.
I checked lines 293–298 against `GetP2MRKeyType`. The shared conventions and distinct
type assignments support a citation. The pin identifies the source for that comparison.
