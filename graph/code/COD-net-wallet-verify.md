---
id: "COD-net-wallet-verify"
type: "code-location"
title: "Wallet: Verification dispatch and stateful proof bounds"
summary: "verify reads the indicator directly. It delegates the stateless payload to SLH-DSA and checks the stateful payload dimensions before requesting an FXMSS root."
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
    lines: "64-84"
    symbol: "FXMSS_HEIGHT; MAX_CONTEXT_SIZE; FXMSS_INDEX_BITS"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L64-L84"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "264-272"
    symbol: "leaf_index_size"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L264-L272"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "627-674"
    symbol: "verify"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L627-L674"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-contexts"
---

# Wallet: Verification dispatch and stateful proof bounds

The key is already a `PublicKey`. `verify` rejects an oversized context or
missing indicator. For 255 it passes the remaining bytes to `slh_dsa_verify`
with the context, the stateful root before the message, and the stateless
root as the verification target.

Otherwise the verifier checks the stateful size bounds, reads the randomizer
and variable-width index, and checks index range below depth 64. It requires
a WOTS+C signature plus exactly one node per level in the remaining bytes.
The context prefix, context, stateless root and message feed the stateful
digest. Only a reconstructed root equal to the public stateful root passes.
This path parses the bytes itself rather than calling `signature_kind`.

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
