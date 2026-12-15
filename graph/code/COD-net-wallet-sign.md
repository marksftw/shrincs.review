---
id: "COD-net-wallet-sign"
type: "code-location"
title: "Wallet: Signing dispatch and cross-root binding"
summary: "sign_with_limit selects the path before applying the stateful work limit. Each branch includes the other component’s root in its message input."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "73-79"
    symbol: "FXMSS_HEIGHT; MAX_CONTEXT_SIZE"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L73-L79"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "223-249"
    symbol: "leaf_position"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L223-L249"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "535-625"
    symbol: "sign; sign_with_limit"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L535-L625"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-contexts"
---

# Wallet: Signing dispatch and cross-root binding

The caller supplies the counter; `sign` supplies the default leaf budget.
`sign_with_limit` rejects contexts over 255 bytes before choosing a path.
Without a selected leaf it writes indicator 255 and passes the stateful
root and message to `slh_dsa_sign`, along with the context and optional
randomness. This includes depth zero in the deployed crate, unlike R1's
structure rejection (SPC-shrincs-algorithms).

With a position, a failed budget check returns an error rather than switching
paths. The stateful branch frames the context with a zero byte and its
length, then includes the stateless root and message. It uses this input
for the randomizer and digest, writes height, randomizer and index, and
lets `fxmss_sign` append the proof. `None` there becomes `WotsCGrindExhausted`.

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
