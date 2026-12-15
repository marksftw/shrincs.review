---
id: COD-net-miniscript-mr-tree
type: code-location
title: P2MR descriptor tree and control blocks
summary: MrTree::walk computes the root and records a path for each leaf in the same traversal. Mr uses the root directly as a version-2 witness program. Its control blocks contain a version byte and sibling hashes, without an internal key.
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
  lines: 128-129
  symbol: MR_MAX_DEPTH
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L128-L129
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 219-244
  symbol: MrLeafVersion::control_byte
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L219-L244
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 781-824
  symbol: MrTree::walk
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L781-L824
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 840-878
  symbol: verify_p2mr_commitment
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L840-L878
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 914-957
  symbol: Mr::leaves
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L914-L957
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 966-979
  symbol: witness_program
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L966-L979
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 1087-1102
  symbol: from_str
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L1087-L1102
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 1292-1306
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L1292-L1306
links:
- type: part-of
  target: IMP-net-miniscript
license: MIT
---

# P2MR descriptor tree and control blocks

MrTree::walk computes the root and records a path for each leaf in the same traversal. Mr uses the root directly as a version-2 witness program. Its control blocks contain a version byte and sibling hashes, without an internal key.

`Mr::from_str` parses the brace-delimited tree and passes it to `Mr::new`.
A leaf alone has height zero. The constructor accepts heights 1 through 128.
During the depth-first walk, each branch appends the right subtree hash to
all paths on the left and the left hash to all paths on the right. This
puts the nearest sibling first, even when the two subtrees differ in height.

`Mr::leaves` serializes the version with its low bit set (`0xc3` or `0xc5`),
then the path. `verify_p2mr_commitment` requires that bit and a nonempty
path of whole 32-byte hashes within the depth limit. It clears the bit,
hashes the script under the recovered version and folds in the siblings.
A match against the output program returns the version and **leaf** hash,
not the root. This interface checks inclusion, not script satisfaction.
