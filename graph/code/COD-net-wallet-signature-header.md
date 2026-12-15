---
id: "COD-net-wallet-signature-header"
type: "code-location"
title: "Wallet: Signature lengths and header classification"
summary: "The indicator predicts the encoded length. signature_kind checks that length and the leaf index without verifying a message or reconstructing a root."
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
    lines: "64-90"
    symbol: "STATELESS_SIGNATURE_SIZE; STATEFUL_SIGNATURE_SIZE_MIN; STATEFUL_SIGNATURE_SIZE_MAX"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L64-L90"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "251-284"
    symbol: "signature_size; leaf_index_size; signature_len_from_indicator"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L251-L284"
  - pin: "PIN-R1-net-wallet"
    path: "crates/shrincs/src/lib.rs"
    blob: "c5267090cc03f4cbd3c64c1db4fcd3c5fb138258"
    lines: "286-327"
    symbol: "SignatureKind; signature_kind"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/crates/shrincs/src/lib.rs#L286-L327"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "implements"
    target: "SPC-derived-constants"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
---

# Wallet: Signature lengths and header classification

`signature_size` starts from the counter; `signature_kind` starts from bytes.
Both use `signature_len_from_indicator` for a stateful position. Indicator
255 denotes the 5777-byte stateless form. Other values give the leaf height.
The path adds one node per level of depth, but the big-endian index stops
growing at eight bytes. The stateful bounds are 548 and 4619 bytes.

After checking the predicted size, the classifier reads the index past
the randomizer and checks its range for depths below 64. This corresponds
to the framing part of SPC-shrincs-algorithms, not its acceptance decision.

Scope: `PIN-R1-net-wallet` records the deployed `ab78e53` transcription.
Spec links identify corresponding operations, not a claim of R1 conformance.
