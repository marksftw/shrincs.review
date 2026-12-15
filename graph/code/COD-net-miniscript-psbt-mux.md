---
id: COD-net-miniscript-psbt-mux
type: code-location
title: Taproot CHECKSIGMUX leaves in PSBT finalization
summary: For a Taproot script spend, the finalizer reads tap_scripts, parses version 0xc2 as a MuxLeaf and compares satisfied witnesses by size. The input check for a recognized mux spend checks the Taproot commitment, not the signatures.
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
  path: src/psbt/mod.rs
  blob: 9f57a3dc1693fd8447c52ba7198b9eb49b76bd27
  lines: 298-302
  symbol: lookup_tap_control_block_map
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L298-L302
- pin: PIN-R1-net-miniscript
  path: src/psbt/finalizer.rs
  blob: 09a92efde269cf0e2e97b9d30bd95602b57f3bac
  lines: 65-86
  symbol: 'construct_tap_witness: mux branch'
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L65-L86
- pin: PIN-R1-net-miniscript
  path: src/psbt/finalizer.rs
  blob: 09a92efde269cf0e2e97b9d30bd95602b57f3bac
  lines: 347-367
  symbol: mux_spend_commitment_check
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L347-L367
- pin: PIN-R1-net-miniscript
  path: src/psbt/finalizer.rs
  blob: 09a92efde269cf0e2e97b9d30bd95602b57f3bac
  lines: 440-467
  symbol: interpreter_inp_check
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L440-L467
- pin: PIN-R1-net-miniscript
  path: src/psbt/finalizer.rs
  blob: 09a92efde269cf0e2e97b9d30bd95602b57f3bac
  lines: 538-546
  symbol: finalize_input_helper
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L538-L546
links:
- type: part-of
  target: IMP-net-miniscript
- type: implements
  target: SPC-checksigmux-0xc2
  note: Taproot witness construction only, not P2MR or signature validation
license: MIT
---

# Taproot CHECKSIGMUX leaves in PSBT finalization

For a Taproot script spend, the finalizer reads tap_scripts, parses version 0xc2 as a MuxLeaf and compares satisfied witnesses by size. The input check for a recognized mux spend checks the Taproot commitment, not the signatures.

The candidate includes the script and serialized control block before size comparison.
The check handles an optional annex before decoding the control block and testing the leaf
version. The draft link covers witness construction only. It does not imply network
enforcement or an assigned SHRINCS flag. P2MR uses a separate witness constructor and a
different source of leaf scripts.
