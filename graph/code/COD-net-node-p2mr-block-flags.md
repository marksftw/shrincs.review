---
id: "COD-net-node-p2mr-block-flags"
type: "code-location"
title: "P2MR deployment and Tripwire flags in block validation"
summary: "GetBlockScriptFlags selects P2MR for the candidate block. ConnectBlock adds the ECC restriction from the incoming coin view. Both queued and inline input checks receive the same block flags."
authors: [255730659, 269093519]
agent:
  tool: "Codex"
  model: "gpt-6.3-astra"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
  subagents:
    - tool: "Claude Code"
      model: "claude-opus-5-5"
      role: "Review of dispatch terminology"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2269-2313"
    symbol: "GetBlockScriptFlags"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2269-L2313"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2508-2518"
    symbol: "Chainstate::ConnectBlock: flag selection"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2508-L2518"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2606-2626"
    symbol: "Chainstate::ConnectBlock: script checks"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2606-L2626"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2070-2093"
    symbol: "CheckInputScripts: cache lookup"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2070-L2093"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2109-2134"
    symbol: "CheckInputScripts: per-input checks"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2109-L2134"
  - pin: "PIN-R1-net-node"
    path: "src/validation.cpp"
    blob: "eba2764918c84faf84d79da5546a1df8e25420a5"
    lines: "2023-2033"
    symbol: "CScriptCheck::operator()"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/validation.cpp#L2023-L2033"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p2mr-tripwire"
    note: "ConnectBlock reads the marker before processing transactions. The ECC restriction takes effect one block after the trigger (P2MR document, lines 196–199 and 240–242)."
  - type: "depends-on"
    target: "COD-net-node-tripwire-marker"
    note: "The pre-loop read determines whether ECC is disabled for this block."
  - type: "cites"
    target: "COD-net-node-p2mr-witness"
    note: "Witness v2 dispatch consumes the flags passed through VerifyScript."
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
    note: "CHECKSIGMUX describes signature dispatch. The node selects P2MR deployment and Tripwire flags in block validation."
---

# P2MR deployment and Tripwire flags in block validation

`GetBlockScriptFlags` adds `SCRIPT_VERIFY_P2MR` when the deployment is active at the supplied index.
`ConnectBlock` passes the candidate index. With P2MR enabled, a marker already present in the view adds
`SCRIPT_VERIFY_P2MR_ECC_DISABLED`. A first match during this block changes the view for subsequent blocks.
All later transactions in the triggering block retain the original flags.

When script checks run for a non-coinbase transaction, `CheckInputScripts` includes the flags alongside
the witness transaction hash in its execution-cache lookup. On a miss, it passes the flags to each
`CScriptCheck`, whether queued or run immediately. That object forwards them to `VerifyScript`.

The `0xc2` CHECKSIGMUX draft describes signature dispatch. The locations above select and
forward block validation flags.

## Method

`claude-opus-5-5` noted inconsistent terminology in the draft. I checked
`SPC-checksigmux-0xc2` against the flag selection in `validation.cpp` and used
“signature dispatch” consistently for the draft.
