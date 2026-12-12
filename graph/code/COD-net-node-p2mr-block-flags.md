---
id: "COD-net-node-p2mr-block-flags"
type: "code-location"
title: "P2MR deployment and Tripwire flags in block validation"
summary: "GetBlockScriptFlags selects P2MR for the candidate block. ConnectBlock adds the ECC restriction from the incoming coin view. Both queued and inline input checks receive the same block flags."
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
  - type: "depends-on"
    target: "COD-net-node-tripwire-marker"
    note: "The pre-loop read determines whether ECC is disabled for this block."
  - type: "cites"
    target: "COD-net-node-p2mr-witness"
    note: "Witness v2 dispatch consumes the flags passed through VerifyScript."
  - type: "cites"
    target: "SPC-checksigmux-0xc2"
    note: "Contrast only: the draft addresses leaf dispatch, not P2MR deployment or Tripwire state."
---

# P2MR deployment and Tripwire flags in block validation

`GetBlockScriptFlags` adds `SCRIPT_VERIFY_P2MR` when the deployment is active at the supplied index.
`ConnectBlock` passes the candidate index. With P2MR enabled, a marker already present in the view adds
`SCRIPT_VERIFY_P2MR_ECC_DISABLED`. A first match during this block changes the view for subsequent blocks,
not the flags for later transactions in this block.

When script checks run for a non-coinbase transaction, `CheckInputScripts` includes the flags alongside
the witness transaction hash in its execution-cache lookup. On a miss, it passes the flags to each
`CScriptCheck`, whether queued or run immediately. That object forwards them to `VerifyScript`.

This is the as-deployed node’s rule selection. The `0xc2` draft concerns the signature dispatch layer;
these locations neither choose a signature scheme nor implement the SHRINCS verifier.

Source: `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, as deployed; SHRINCS spec window `f6ec72b`).
