---
id: COD-net-miniscript-mr-leaf
type: code-location
title: P2MR leaf templates and witness selection
summary: 'MrLeaf chooses signatures within a leaf. Mr::get_satisfaction then compares complete witnesses across leaves. The weight estimate uses a different rule: it budgets for the largest signature items rather than the shortest available signatures.'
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
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 126-127
  symbol: MR_MAX_KEYS
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L126-L127
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 427-442
  symbol: MrKey::max_sig_size
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L427-L442
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 519-558
  symbol: MrLeaf::multi
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L519-L558
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 578-619
  symbol: MrLeaf::encode
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L578-L619
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 621-656
  symbol: MrLeaf::satisfy
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L621-L656
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 658-731
  symbol: MrLeaf::parse_script
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L658-L731
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 984-1040
  symbol: weight_to_satisfy_with_keys
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L984-L1040
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 1052-1070
  symbol: Mr::get_satisfaction
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L1052-L1070
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 1664-1688
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L1664-L1688
links:
- type: part-of
  target: IMP-net-miniscript
license: MIT
---

# P2MR leaf templates and witness selection

MrLeaf chooses signatures within a leaf. Mr::get_satisfaction then compares complete witnesses across leaves. The weight estimate uses a different rule: it budgets for the largest signature items rather than the shortest available signatures.

`pk_mr` uses one key and CHECKSIG. `multi_mr` adds CHECKSIGADD for
subsequent keys and ends with a threshold comparison. The text and script
parsers both route thresholds through `multi`: the threshold must be positive
and at most the key count, with at most 999 distinct keys and no mixing of
PQC and ECC versions. The first key determines the version for the leaf hash.

`lookup_mr_sig` receives each whole `MrKey` and that hash. A hybrid thus
occupies one stack position. With fewer than `k` results the leaf drops out;
otherwise `satisfy` keeps the first `k` by length then key index. It emits
slots in reverse key order, leaving unused slots empty. The descriptor adds
the script and control block before comparing sizes and returns an empty
scriptSig with the winning witness.

For estimates, `weight_to_satisfy_with_keys` filters leaves by the count of
eligible keys, then minimizes the leaf bounds. It does not filter the keys
inside the bound. The example at lines 1681–1688 counts the larger hybrid
item even when the predicate selects the other key.
