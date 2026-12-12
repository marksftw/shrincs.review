---
id: "COD-net-wallet-p2mr-witness"
type: "code-location"
title: "Wallet P2MR finalized witness evaluation"
summary: "The PSBT adapter installs one final witness on a transaction copy. The wallet checks a committed template, pairs stack items in reverse with script keys and requires exactly the threshold count."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "114-118"
    symbol: "SIGOPS_COST; P2MR_ECC_MAX_STACK_ELEMENT_SIZE"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L114-L118"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "571-618"
    symbol: "VerifyError"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L571-L618"
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "670-818"
    symbol: "P2mrSpend; verify_p2mr_input; verify_finalized_psbt_input"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L670-L818"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "depends-on"
    target: "COD-net-wallet-p2mr-inputs"
  - type: "depends-on"
    target: "COD-net-wallet-p2mr-check"
license: "MIT"
---

# Wallet P2MR finalized witness evaluation

`verify_finalized_psbt_input` puts the selected final witness on a copy of the unsigned
transaction and supplies the PSBT prevouts. `verify_p2mr_input`
checks the spent output, rejects an identified annex, checks the commitment and
parses the script. It expects one stack item per key and applies the leaf-specific size limit.

The loop walks keys in script order and stack items in reverse. The number of successful
checks must equal the threshold, not merely meet a minimum.

The initial budget is 50 plus the serialized witness length in bytes. Each nonempty item
costs 50 before `check_signature` runs, even for a composite key. Empty items record a false
entry without a charge. Errors distinguish encoding from each component check. `P2mrSpend`
keeps the flags in script order and separately pairs SHRINCS public keys with signature kinds.

This is a template checker, not a general interpreter. In particular it does not consult the
chain's ECC Tripwire state. Its success alone does not establish block acceptance.
