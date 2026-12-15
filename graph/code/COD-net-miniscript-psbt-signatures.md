---
id: COD-net-miniscript-psbt-signatures
type: code-location
title: Leaf-specific signature lookup in PsbtInputSatisfier
summary: "The SHRINCS and MrKey lookups read the selected input\u2019s proprietary map. Each asks its key object to build a lookup key from the leaf hash and returns a copy of the stored bytes if present."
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
  lines: 261-288
  symbol: lookup_tap_leaf_script_sig; lookup_shrincs_sig; lookup_mr_sig
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/psbt/mod.rs#L261-L288
links:
- type: part-of
  target: IMP-net-miniscript
license: MIT
---

# Leaf-specific signature lookup in PsbtInputSatisfier

The SHRINCS and MrKey lookups read the selected input’s proprietary map. Each asks its key object to build a lookup key from the leaf hash and returns a copy of the stored bytes if present.

The ordinary Taproot script path reads tap_script_sigs by x-only public key and leaf hash.
The two proprietary lookups instead return optional byte vectors. Neither method parses the
bytes or checks a signature. The key objects define the field encoding. These are PSBT
accessors, not implementations of the SHRINCS signature algorithms.
