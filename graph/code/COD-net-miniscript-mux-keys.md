---
id: COD-net-miniscript-mux-keys
type: code-location
title: Taproot mux scheme flags and descriptor key translation
summary: MuxKey converts a descriptor key to flagged x-only bytes for BIP 340, but carries a fixed SHRINCS key unchanged through translation. The scheme flag belongs to the script push, not to the SHRINCS signature lookup key.
authors:
- 255730659
agent:
  tool: hermes-agent
  model: gpt-6.3-astra-900k
  autonomy: autopilot
  operator_reviewed: false
  protocol_version: 0.3.2
created: '2026-12-12'
updated: '2026-12-12'
baseline: R1
pins:
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 48-55
  symbol: MUX_FLAG_BIP340
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L48-L55
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 64-116
  symbol: ShrincsPk::psbt_sig_key
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L64-L116
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 131-152
  symbol: ShrincsPk::from_str
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L131-L152
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 154-178
  symbol: MuxKey::flag
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L154-L178
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 191-227
  symbol: MuxKey::from_bytes
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L191-L227
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 288-302
  symbol: iter_shrincs
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L288-L302
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 348-360
  symbol: translate_pk
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L348-L360
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 489-498
  symbol: key_from_tree
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L489-L498
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 130-143
  symbol: PSBT_P2MR_SIG_SUBTYPE
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L130-L143
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 444-453
  symbol: MrKey::psbt_sig_key
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L444-L453
links:
- type: part-of
  target: IMP-net-miniscript
- type: implements
  target: SPC-checksigmux-0xc2
  note: Flagged public keys in Taproot scripts only
- type: implements
  target: SPC-checksigmux-bip340
  note: X-only key representation for the Schnorr entry, not verification
license: MIT
---

# Taproot mux scheme flags and descriptor key translation

MuxKey converts a descriptor key to flagged x-only bytes for BIP 340, but carries a fixed SHRINCS key unchanged through translation. The scheme flag belongs to the script push, not to the SHRINCS signature lookup key.

`key_from_tree` parses `shrincs` with one hex argument as a fixed 48-byte
`ShrincsPk`. Other terminals go to the generic descriptor key parser.
`iter_pk` visits only the Schnorr keys; `iter_shrincs` visits the other set.
`translate_pk` applies the translator only to the former.

For script output, `to_bytes` prefixes the 32-byte x-only serialization with
`0x02` or the SHRINCS bytes with `0x01`. `from_bytes` splits off the flag
before calling the corresponding parser. These are the fork's choices;
the draft link does not imply an assigned SHRINCS flag or implementation
of either signature algorithm.

For a SHRINCS signature, `ShrincsPk::psbt_sig_key` uses the `shrincs` prefix,
subtype `0x00`, and the unflagged key followed by the leaf hash. Compare
`MrKey::psbt_sig_key` in `mr.rs`: the `p2mr` prefix and subtype `0x01`
select a different record whose key data includes the full script key
before the hash.
