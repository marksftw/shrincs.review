---
id: "COD-flockroot-verify-stateless"
type: "code-location"
title: "Stateless SHRINCS verification: FORS, hypertree and WOTS-TW (flockroot)"
summary: "Stateless verification with the R0 parameters: the stateless message digest and index extraction, base_2b, the WOTS-TW message map, FORS and XMSS public keys from signatures, and the final comparison with sl_root."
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
    lines: "251-502"
    symbol: "verify_stateless"
    permalink: "https://github.com/starius/flockroot/blob/246f2559e7447f2471f5b0cddfb625232b7ce00d/src/shrincs.rs#L251-L502"
links:
  - type: "part-of"
    target: "IMP-impl-flockroot"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-xmss"
  - type: "implements"
    target: "SPC-wots-tw"
license: "MIT"
---

# Stateless SHRINCS verification: FORS, hypertree and WOTS-TW (flockroot)

Stateless verification with the R0 parameters: the stateless message digest and index extraction, base_2b, the WOTS-TW message map, FORS and XMSS public keys from signatures, and the final comparison with sl_root.

The repository's benchmarks isolate the stateful path; the stateless path is exercised by a separate vector test.

Location: `src/shrincs.rs` lines 251-502 of `starius/flockroot` at `246f2559` (PIN-R0-impl-flockroot; BIP window unpinned; licensed MIT and MIT OR Apache-2.0, nothing is reproduced here). Structural description in our own words from comments, docs and declarations; correctness is not reviewed. Blobs checked against the repository tree: `src/shrincs.rs` `08661ffe…`. The pin record lists no paths, so the blobs are not in the pins.
