---
id: "COD-net-wallet-signer"
type: "code-location"
title: "Wallet signing policy and counter reservation"
summary: "ShrincsSigner separates new-key registration, read-only fee estimates and signing. Only sign_message reserves a counter. No counter selects stateless signing; a store error stops the call."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "125-183"
    symbol: "ShrincsSigner; generate; with_max_leaves"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L125-L183"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "200-234"
    symbol: "next_signature_sizes; max_next_signature_size"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L200-L234"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/signer.rs"
    blob: "bd2512d36c65a6126dd69a249624a0747fc38671"
    lines: "236-269"
    symbol: "sign_message"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/signer.rs#L236-L269"
  - pin: "PIN-R1-net-wallet"
    path: "src/shrincs/mod.rs"
    blob: "0eeab3a3b5d69661575eb517de06d19e8496aac3"
    lines: "106-108"
    symbol: "TAPSCRIPT_CONTEXT"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/shrincs/mod.rs#L106-L108"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-on-managing-state"
    note: "Caller side of reservation, exhaustion and stateless fallback."
  - type: "depends-on"
    target: "COD-net-wallet-state"
license: "MIT"
---

# Wallet signing policy and counter reservation

`generate` registers the public key returned by key generation. `new` attaches a
store without registering anything, while `stateless` leaves the store absent.
These constructors in `src/shrincs/signer.rs` do not infer a counter from a key.

For fee estimates, `next_signature_sizes` advances a local copy of the state and
asks the structure for each size. `max_next_signature_size` considers at least
one signature and adds a byte for a possible sighash suffix. Neither estimate
allocates the indices it projects.

For actual signing, if the leaf count is unavailable or above the configured
limit and a usable counter exists, `sign_message` returns `TreeTooLarge` before
reservation. Otherwise an attached store receives `reserve`. An error stops
signing; an absent store or a successful result without a counter selects the
stateless path. The wallet passes the optional index, empty tapscript context
and work limit to `bdk_shrincs::sign_with_limit`. The underlying algorithm is
in the independent crate described by `IMP-net-wallet` (spec window `ab78e53`),
not an R1 algorithm reimplementation in this wrapper.
