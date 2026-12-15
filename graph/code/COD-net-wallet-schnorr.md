---
id: "COD-net-wallet-schnorr"
type: "code-location"
title: "BIP 340 signing on wallet mux leaves"
summary: "sign_mux_schnorr uses the same committed leaf selection as the SHRINCS signer but reads key origins and writes Taproot script signatures. It does not reserve SHRINCS counters."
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
    lines: "386-472"
    symbol: "sign_mux_schnorr"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L386-L472"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-checksigmux-bip340"
    note: "BIP 340 key selection and signing with the mux-specific digest."
  - type: "depends-on"
    target: "COD-net-wallet-sighash"
license: "MIT"
---

# BIP 340 signing on wallet mux leaves

In `src/shrincs/signer.rs`, `sign_mux_schnorr` collects previous outputs once,
when it reaches the first unfinalized candidate with a mux leaf. It visits
Schnorr keys in the templates returned by `input_mux_leaves`. An entry already
in `tap_script_sigs` for the x-only key and leaf hash is enough to skip that
pair. This differs from the SHRINCS proprietary-field verification step.

A recorded key origin selects a BIP 32 request; otherwise the lookup uses the
x-only public key. Missing keys and keypairs with a different x-only public
key are skipped. The signer passes the BIP 340 flag to `mux_sighash`, signs
with secp256k1 and stores the signature with its hash type. Its result lists
input and key pairs, while the PSBT map also distinguishes the leaf hash.
