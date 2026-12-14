---
id: COD-net-miniscript-psbt-mr-witness
type: code-location
title: From P2MR proprietary records to a final PSBT witness
summary: The P2MR finalizer selects the smallest satisfiable witness among committed leaf records. After the input check succeeds, finalization replaces the input, retaining UTXOs and final spend fields rather than the proprietary map.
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
  path: src/psbt/finalizer.rs
  blob: 09a92efde269cf0e2e97b9d30bd95602b57f3bac
  lines: 370-407
  symbol: construct_mr_witness
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L370-L407
- pin: PIN-R1-net-miniscript
  path: src/psbt/finalizer.rs
  blob: 09a92efde269cf0e2e97b9d30bd95602b57f3bac
  lines: 411-455
  symbol: mr_spend_commitment_check; interpreter_inp_check
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L411-L455
- pin: PIN-R1-net-miniscript
  path: src/psbt/finalizer.rs
  blob: 09a92efde269cf0e2e97b9d30bd95602b57f3bac
  lines: 535-605
  symbol: finalize_input_helper; finalize_input
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/finalizer.rs#L535-L605
links:
- type: part-of
  target: IMP-net-miniscript
license: MIT
---

# From P2MR proprietary records to a final PSBT witness

The P2MR finalizer selects the smallest satisfiable witness among committed leaf records. After the input check succeeds, finalization replaces the input, retaining UTXOs and final spend fields rather than the proprietary map.

The prefix and subtype select leaf records, not signatures. For each record the finalizer
checks the script and control block against the output, then parses the script at the returned
version. It skips failed candidates. Size comparisons include the script and control block;
equal sizes leave the earlier candidate in place. No candidate yields CouldNotSatisfyTr.

For an empty scriptSig and a P2MR output the input check tests the commitment, not the
signatures. Replacement applies only to newly finalized inputs: either final field already
being present causes an early return. This path follows P2MR, not the Taproot draft.
