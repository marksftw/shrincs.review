---
id: "COD-net-wallet-psbt"
type: "code-location"
title: "Wallet SHRINCS signatures on PSBT mux leaves"
summary: "The wallet filters Taproot leaves by commitment, template and public key, then checks an existing proprietary signature against the current message before calling the counter-consuming signer."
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
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "20-62"
    symbol: "input_mux_leaves; p2tr_output_key"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L20-L62"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "271-363"
    symbol: "sign_psbt; sign_psbt_input"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L271-L363"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/mod.rs"
    blob: "0eeab3a3b5d69661575eb517de06d19e8496aac3"
    lines: "119-137"
    symbol: "split_sighash_type"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/mod.rs#L119-L137"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-checksigmux-0xc2"
    note: "Selection of committed 0xc2 leaves; the SHRINCS PSBT field is wallet-specific."
  - type: "implements"
    target: "SPC-on-managing-state"
    note: "Checks for an already valid signature before requesting another reservation."
  - type: "depends-on"
    target: "COD-net-wallet-signer"
  - type: "depends-on"
    target: "COD-net-wallet-sighash"
license: "MIT"
---

# Wallet SHRINCS signatures on PSBT mux leaves

`sign_psbt` walks inputs in order. An error leaves earlier insertions intact.
In `src/shrincs/signer.rs`, `sign_psbt_input` skips finalized inputs and inputs
without a mux leaf before collecting prevouts. `input_mux_leaves` requires a
P2TR output, checks the control-block commitment and parses the script as a
known template. The SHRINCS caller keeps leaves containing its public key.

The proprietary field is indexed by public key and leaf hash. Presence alone
is not enough to skip signing: `split_sighash_type` must decode the element,
the type must match the request, and the signature must verify on the current
mux digest with the wallet context. This check precedes `sign_message`.

For a fresh signature the signer records its kind before adding any non-default
hash-type byte. The size in `ShrincsSigned` includes that byte when present.
The signer writes the field, not the final witness.
