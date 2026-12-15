---
id: "COD-flockroot-shrincs-params"
type: "code-location"
title: "SHRINCS constants with experimental binary WOTS+C (flockroot)"
summary: "Size and address constants for the SHRINCS verifier: 16-byte hashes, a 48-byte public key, the R0 stateless parameters, the fixed context flockroot, and an experimental WOTS+C with 1-bit chains (128 chains, constant sum 64)."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R0"
pins:
  - pin: "PIN-R0-impl-flockroot"
    path: "src/shrincs.rs"
    lines: "5-52"
    symbol: "WOTS_C_CHAIN_BITS"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/shrincs.rs#L5-L52"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
  - type: "implements"
    target: "SPC-parameters"
    note: "variant: WOTS+C chain bits 1 instead of 4; stateless parameters as R0"
license: "MIT"
---

# SHRINCS constants with experimental binary WOTS+C (flockroot)

Size and address constants for the SHRINCS verifier: 16-byte hashes, a 48-byte public key, the R0 stateless parameters, the fixed context flockroot, and an experimental WOTS+C with 1-bit chains (128 chains, constant sum 64).

The repository states that this is a performance experiment, not a conforming implementation. Stateful lengths become 2074 + 16*depth, which overlap the stateless length range, so dispatch relies on 5,776 not having that form.

Location: `src/shrincs.rs` lines 5-52 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/shrincs.rs` `08661ffe…`. The pin record lists no paths, so the blobs are not in the pins.
