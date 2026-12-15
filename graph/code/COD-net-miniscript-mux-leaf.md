---
id: COD-net-miniscript-mux-leaf
type: code-location
title: Taproot mux script templates and signature selection
summary: MuxLeaf encodes single-key and mixed-scheme threshold scripts under Taproot leaf version 0xc2. Both signature lookups use the same leaf hash. The result contains stack arguments only, not the script or control block.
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
  lines: 48-63
  symbol: TAPROOT_LEAF_MUX
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L48-L63
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 73-76
  symbol: mux_leaf_version
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L73-L76
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 180-189
  symbol: max_sig_item_size
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L180-L189
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 247-280
  symbol: MuxLeaf::multi
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L247-L280
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 304-337
  symbol: max_satisfaction_size
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L304-L337
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 363-384
  symbol: MuxLeaf::leaf_hash
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L363-L384
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 386-422
  symbol: MuxLeaf::satisfy
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L386-L422
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 425-480
  symbol: MuxLeaf::parse_script
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L425-L480
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 501-520
  symbol: from_tree
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L501-L520
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mux.rs
  blob: 30c328b506f74a5de3cf6f6a0468747a2bf729ad
  lines: 766-793
  symbol: satisfy_orders_and_selects_signatures
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L766-L793
links:
- type: part-of
  target: IMP-net-miniscript
- type: implements
  target: SPC-checksigmux-0xc2
  note: Script encoding and witness arguments for the two supported templates
- type: implements
  target: SPC-checksigmux-bip340
  note: Schnorr script-signature lookup within a mux leaf only
license: MIT
---

# Taproot mux script templates and signature selection

MuxLeaf encodes single-key and mixed-scheme threshold scripts under Taproot leaf version 0xc2. Both signature lookups use the same leaf hash. The result contains stack arguments only, not the script or control block.

`pk_mux` ends after the first CHECKSIG. `multi_mux` adds CHECKSIGADD for
each further key, then the threshold and NUMEQUAL. The script parser takes
no version argument: it reads minimal instructions and requires the threshold
tail to exhaust the script. Like the text parser it calls `multi`, which
accepts distinct keys of either scheme together, up to 999 keys, with a
threshold from one to the key count.

`leaf_hash` combines the encoded script with the mux version. `satisfy`
passes this hash to `lookup_tap_leaf_script_sig` for Schnorr keys and
`lookup_shrincs_sig` for SHRINCS keys. It converts the former results to
bytes and ranks all available items by length, breaking ties by key index.
Fewer than `k` results yield no stack. Otherwise the shortest `k` stay in
their slots and the stack is emitted in reverse key order.

The two-of-three example at lines 766–793 puts SHRINCS between two Schnorr
keys. When all three signatures are present the middle slot is empty, not
removed. By contrast `max_satisfaction_size` counts the largest `k` item
bounds plus an empty item for each unused slot. Its SHRINCS size argument
already includes any sighash byte.
