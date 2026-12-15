---
id: COD-net-miniscript-mr-keys
type: code-location
title: P2MR key encodings and leaf versions
summary: MrKey separates the byte pushed with a public key from the key version used for signature messages. A PQC key carries a type byte; an ECC key has no prefix even when its message key version is nonzero.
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
  lines: 99-121
  symbol: P2MR_LEAF_PQC
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L99-L121
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 246-304
  symbol: MrKey::key_version
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L246-L304
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 335-425
  symbol: MrKey::from_bytes
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L335-L425
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 455-490
  symbol: MrKey::from_tree
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L455-L490
- pin: PIN-R1-net-miniscript
  path: src/descriptor/mr.rs
  blob: 0c4f5d64599007ab1430218d594e7534c4b8be5a
  lines: 1452-1475
  permalink: https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L1452-L1475
links:
- type: part-of
  target: IMP-net-miniscript
license: MIT
---

# P2MR key encodings and leaf versions

MrKey separates the byte pushed with a public key from the key version used for signature messages. A PQC key carries a type byte; an ECC key has no prefix even when its message key version is nonzero.

`MrKey::from_tree` chooses among five forms by name and argument count.
`from_bytes` starts instead with the caller's leaf version:

| Leaf | Script key, in component order | Message key version |
| --- | --- | --- |
| PQC `0xc2` | `0x01`, SHRINCS | `0x01` |
| PQC `0xc2` | `0x03`, SHRINCS, P-521 | `0x03` |
| PQC `0xc2` | `0x07`, SHRINCS, P-521, x-only secp256k1 | `0x07` |
| ECC `0xc4` | P-521 (66 bytes) | `0x00` |
| ECC `0xc4` | P-521 and x-only secp256k1 (98 bytes total) | `0x06` |

The ECC decoder chooses by length. The hybrid example at lines 1452–1475
pairs a missing `key_type` with `key_version` 0x06 and checks that the
serialized key starts directly with the P-521 bytes. The PQC type describes
a combination of components, not a Taproot CHECKSIGMUX scheme selection.
