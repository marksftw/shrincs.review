---
id: "COD-net-wallet-sighash"
type: "code-location"
title: "Wallet signature messages for Taproot mux leaves"
summary: "mux_sighash replaces the key version in the Taproot script-path message with the supplied scheme flag. Both signers and the finalized-input verifier use this helper."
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
    path: "src/shrincs/sighash.rs"
    blob: "7ae0056f1f21b005f37f6477382342f3b8c001c3"
    lines: "40-83"
    symbol: "mux_sighash"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/sighash.rs#L40-L83"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/sighash.rs"
    blob: "7ae0056f1f21b005f37f6477382342f3b8c001c3"
    lines: "85-122"
    symbol: "psbt_prevouts; psbt_sighash_type"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/sighash.rs#L85-L122"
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
    note: "Scheme-dependent key version in the script-path extension."
  - type: "implements"
    target: "SPC-checksigmux-bip340"
    note: "The Schnorr caller uses key version 0x02."
license: "MIT"
---

# Wallet signature messages for Taproot mux leaves

`src/shrincs/sighash.rs` collects outputs in unsigned transaction input order.
For each input it prefers the witness UTXO. Otherwise it matches the previous
transaction ID and indexes its outputs. A missing requested hash type means
Taproot default; an unconvertible type is an error.

`mux_sighash` takes the previous outputs separately from the transaction. It
asks the Taproot encoder for a script spend with no annex, the supplied leaf
hash and the no-separator position. Before hashing, it replaces the byte just
before the final four position bytes. The leaf hash commits to the leaf
version; the replacement byte identifies the signing scheme instead.

The wallet uses `0x02` for BIP 340 and `0x01` for SHRINCS. The latter is a
wallet convention in `mod.rs`, not an assignment by `SPC-checksigmux-0xc2`.
This helper builds a transaction digest, not the internal SHRINCS message hash.
