---
id: "COD-net-wallet-mux-verify"
type: "code-location"
title: "Wallet verification of finalized mux spends"
summary: "verify_mux_input checks a committed Taproot mux template, pairs keys with witness items in reverse stack order and requires exactly the threshold count. MuxSpend preserves signer order and SHRINCS signature kinds."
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
    path: "src/shrincs/verify.rs"
    blob: "65cf6b778df5f0a9b7d2ba64efe7195a052230d5"
    lines: "99-155"
    symbol: "MuxSpend; verify_mux_input"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/verify.rs#L99-L155"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/verify.rs"
    blob: "65cf6b778df5f0a9b7d2ba64efe7195a052230d5"
    lines: "157-247"
    symbol: "mux_sighash; SIGOPS_COST"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/verify.rs#L157-L247"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/verify.rs"
    blob: "65cf6b778df5f0a9b7d2ba64efe7195a052230d5"
    lines: "249-265"
    symbol: "verify_finalized_psbt_input"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/verify.rs#L249-L265"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/mod.rs"
    blob: "0eeab3a3b5d69661575eb517de06d19e8496aac3"
    lines: "106-112"
    symbol: "TAPSCRIPT_CONTEXT; SIGOPS_COST"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/mod.rs#L106-L112"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/mod.rs"
    blob: "0eeab3a3b5d69661575eb517de06d19e8496aac3"
    lines: "119-137"
    symbol: "split_sighash_type"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/mod.rs#L119-L137"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/mod.rs"
    blob: "0eeab3a3b5d69661575eb517de06d19e8496aac3"
    lines: "61-73"
    symbol: "TAPSCRIPT_CONTEXT; SIGOPS_COST"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/mod.rs#L61-L73"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-checksigmux-0xc2"
    note: "Template-limited wallet evaluation of 0xc2 spends, not a consensus interpreter."
  - type: "implements"
    target: "SPC-checksigmux-bip340"
    note: "Schnorr verification branch for nonempty BIP 340 elements."
  - type: "depends-on"
    target: "COD-net-wallet-sighash"
license: "MIT"
---

# Wallet verification of finalized mux spends

`verify_finalized_psbt_input` in `src/shrincs/verify.rs` gathers prevouts and
copies available final witnesses into a clone of the unsigned transaction.
It checks only the requested input. `verify_mux_input` requires a P2TR output,
rejects an annex, checks the control block’s version and commitment, and parses
the script as a supported mux template.

The remaining stack must have one item per key within the element size limit.
The first script key takes the last stack item. Empty items record a nonsigner.
For other items the key selects the signature decoder and mux digest flag.
Schnorr uses secp256k1. SHRINCS uses the indicator-derived length, allowing
one extra byte only for a valid non-default hash type, then delegates to
`bdk_shrincs::verify` and extracts the signature kind.

The budget starts at serialized witness size plus 50. Each nonempty check costs
50 after evaluation; a negative balance takes precedence over the invalid
signature error. Success requires exactly `k` signed positions, not merely at
least `k`. The empty context and equal charge for SHRINCS are wallet choices
recorded in `mod.rs`, not rules inferred from the BIP 340 entry.
