---
id: COD-net-miniscript-psbt-leaves
type: code-location
title: P2MR leaf records in PSBT inputs
summary: Descriptor updates store each P2MR leaf script in the input proprietary map. The control block determines the record key. Output updates skip this step.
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
  lines: 1034-1092
  symbol: PsbtFields; Input and Output implementations
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L1034-L1092
- pin: PIN-R1-net-miniscript
  path: src/psbt/mod.rs
  blob: 9f57a3dc1693fd8447c52ba7198b9eb49b76bd27
  lines: 1250-1260
  symbol: 'update_item_with_descriptor_helper: Descriptor::Mr'
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L1250-L1260
links:
- type: part-of
  target: IMP-net-miniscript
license: MIT
---

# P2MR leaf records in PSBT inputs

Descriptor updates store each P2MR leaf script in the input proprietary map. The control block determines the record key. Output updates skip this step.

Both adapters expose a proprietary map. The distinction is whether the adapter provides tap_scripts.
Only the input does. The writer uses that test as a gate, not as a destination: it pairs the key
from psbt_leaf_script_key with the raw script bytes in the proprietary map. This is the deployed
P2MR representation, not the CHECKSIGMUX Taproot leaf format.
