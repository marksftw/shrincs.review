---
id: "IMP-net-wallet"
type: "implementation"
title: "SHRINCSNET wallet: bdk-dev with crates/shrincs (as deployed)"
summary: "The bdk fork behind the SHRINCSNET web and example wallets. crates/shrincs is an independent Rust SHRINCS implementation (keygen, sign, verify) transcribing spec ab78e53, used with a counter StateStore, a P2MR signer and P-521. Lane as-deployed, Tier-1."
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
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "496-674"
    symbol: "keygen; keygen_with_limit; sign; sign_with_limit; verify"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L496-L674"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/README.md"
    blob: "cb6583e87daa56650ef800c12413b3a87be66d97"
    lines: "45-46"
    symbol: "spec commit transcribed"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/README.md#L45-L46"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/README.md"
    blob: "cb6583e87daa56650ef800c12413b3a87be66d97"
    lines: "65-67"
    symbol: "License section"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/README.md#L65-L67"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/Cargo.toml"
    blob: "3fa0ed93b4472eebaf529f2714be66d28b17f9d1"
    lines: "6"
    symbol: "package.license"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/Cargo.toml#L6"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "236-269"
    symbol: "ShrincsSigner::sign_message"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L236-L269"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "1-20"
    symbol: "module docs: StateStore contract"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L1-L20"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/state.rs"
    blob: "f9e0144abb497ceb82b04d9596745247731502e6"
    lines: "55-81"
    symbol: "StateStore"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/state.rs#L55-L81"
links:
  - type: "cites"
    target: "PIN-R1-net-wallet"
    note: "the pin of this implementation; lane as-deployed"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "family A, BIP window ab78e53e09736576adc53a76a0e6aa0efbc8b6b7; keygen, sign and verify in crates/shrincs"
  - type: "implements"
    target: "SPC-on-managing-state"
    note: "StateStore: store-then-sign, exhaustion recorded, stateless when state is unknown"
license: "MIT"
---

# SHRINCSNET wallet: bdk-dev with crates/shrincs (as deployed)

The bdk fork behind the SHRINCSNET web and example wallets. crates/shrincs is an independent Rust SHRINCS
implementation (keygen, sign, verify) transcribing spec ab78e53, used with a counter StateStore, a P2MR signer and
P-521. Lane as-deployed, Tier-1.

- Repository: `shrincsnet/bdk-dev` at `88a2202a87c4cce92db474c5c0c4997ada2d4cab`, branch `feat/p2mr`.
- Lane: as-deployed (the signer behind the web wallet, which compiles it to WebAssembly, and the `p2mr_signet`
  example). Family A; review tier Tier-1. It is in the shrincsnet organisation but not marked first party in its pin.
- Spec commit targeted: `ab78e53e09736576adc53a76a0e6aa0efbc8b6b7`, stated in `crates/shrincs/README.md` and
  `tests/upstream_vectors.rs`. Its reference code is identical to the node's window `f6ec72b` apart from assertions
  (`GRV-000004`).
- State handling: `src/shrincs/state.rs` and `signer.rs`. Restores and fallback are covered by `GRV-000002` and
  `GRV-000005`, and the example's state layout by `FND-000160`.
- Upstream license: `MIT OR Apache-2.0`, declared in `crates/shrincs/Cargo.toml` and the crate README, with
  `LICENSE-MIT` and `LICENSE-APACHE` at the pinned commit. The pin records `NOASSERTION`, which is what GitHub
  reports for the dual licence. Constant-time claim: none (`constant_time_claim: false`; the README says it is not
  constant-time).

Nothing from this implementation is copied into this repository.
