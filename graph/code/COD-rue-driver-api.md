---
id: "COD-rue-driver-api"
type: "code-location"
title: "Driver API and signature type (rue-shrincs)"
summary: "The Rust driver's public API (key generation, stateful, stateless and composite signing, verification with ctx) and the signature wrapper that classifies a signature as stateful or stateless."
authors: [3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-rue"
    path: "driver/src/lib.rs"
    lines: "1-253"
    symbol: "keygen; sign_stateful; sign_stateless; sign; verify; verify_bytes"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/lib.rs#L1-L253"
  - pin: "PIN-R0-impl-rue"
    path: "driver/src/signature.rs"
    lines: "1-154"
    symbol: "Signature; SignatureKind"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/signature.rs#L1-L154"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Driver API and signature type (rue-shrincs)

The Rust driver's public API (key generation, stateful, stateless and composite signing, verification with ctx) and the signature wrapper that classifies a signature as stateful or stateless.

Location: `driver/src/lib.rs` lines 1-253; `driver/src/signature.rs` lines 1-154 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `driver/src/lib.rs` `fda357cf…`, `driver/src/signature.rs` `8437fc5d…`. The pin record lists no paths, so the blobs are not in the pins.
