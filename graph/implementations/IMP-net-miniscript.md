---
id: "IMP-net-miniscript"
type: "implementation"
title: "SHRINCSNET descriptors: rust-miniscript-dev (as deployed)"
summary: "The rust-miniscript fork behind SHRINCSNET wallets: mr() P2MR descriptors with SHRINCS, P-521 and secp256k1 hybrid keys, P2MR PSBT fields, and mux.rs CHECKSIGMUX 0xc2 leaves for tr(). It has no SHRINCS algorithms. Lane as-deployed, Tier-2."
authors: [23396902, 3592194]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: true
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "99-100"
    symbol: "P2MR_LEAF_PQC"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L99-L100"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mr.rs"
    blob: "0c4f5d64599007ab1430218d594e7534c4b8be5a"
    lines: "914-928"
    symbol: "Mr::new (refuses a one-leaf tree)"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mr.rs#L914-L928"
  - pin: "PIN-R1-net-miniscript"
    path: "src/descriptor/mux.rs"
    blob: "30c328b506f74a5de3cf6f6a0468747a2bf729ad"
    lines: "1-49"
    symbol: "module docs; TAPROOT_LEAF_MUX"
    permalink: "https://github.com/shrincsnet/rust-miniscript-dev/blob/5365f5e14b8cd98ed564e226441faf93ed03565c/src/descriptor/mux.rs#L1-L49"
links:
  - type: "cites"
    target: "PIN-R1-net-miniscript"
    note: "the pin of this implementation; lane as-deployed"
  - type: "cites"
    target: "PIN-R1-net-node"
    note: "mr() follows the node's P2MR rules (doc/p2mr-pqc.md)"
  - type: "implements"
    target: "SPC-checksigmux-0xc2"
    note: "mux.rs: tr() leaves of version 0xc2 with flags 0x01 SHRINCS and 0x02 BIP 340"
license: "MIT"
---

# SHRINCSNET descriptors: rust-miniscript-dev (as deployed)

The rust-miniscript fork behind SHRINCSNET wallets: mr() P2MR descriptors with SHRINCS, P-521 and secp256k1 hybrid
keys, P2MR PSBT fields, and mux.rs CHECKSIGMUX 0xc2 leaves for tr(). It has no SHRINCS algorithms. Lane as-deployed,
Tier-2.

- Repository: `shrincsnet/rust-miniscript-dev` at `5365f5e14b8cd98ed564e226441faf93ed03565c`, branch `p2mr`.
- Lane: as-deployed. Review tier Tier-2. Spec commit: none, since it implements no SHRINCS algorithm
  (`bip_window: n/a` in its pin). Keys are parsed and placed in scripts; signatures come from a satisfier.
- Two dialects of leaf version 0xc2. `mr()` uses the node's P2MR form (a type bitmask) and refuses one-leaf trees
  (`GRV-000006`). `mux.rs` uses the CHECKSIGMUX draft's flags in P2TR, which SHRINCSNET does not enforce
  (`GRV-000009`).
- Upstream license: `CC0-1.0`. Constant-time claim: not applicable.

Nothing from this implementation is copied into this repository.
