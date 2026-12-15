---
id: "COD-rue-p2-shrincs"
type: "code-location"
title: "p2_shrincs coin puzzle and spend driver (rue-shrincs)"
summary: "A Chia coin puzzle spendable only with a SHRINCS signature over a domain-separated hash of the delegated puzzle's tree hash and the coin ID (asserted on chain), and the Rust driver that builds its spends."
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
    path: "puzzles/p2_shrincs.rue"
    lines: "1-30"
    symbol: "main; DOMAIN"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/puzzles/p2_shrincs.rue#L1-L30"
  - pin: "PIN-R0-impl-rue"
    path: "driver/src/puzzle.rs"
    lines: "1-709"
    symbol: "P2ShrincsArgs; P2ShrincsSolution; p2_shrincs_puzzle_hash; spend_message; SpendSigner"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/driver/src/puzzle.rs#L1-L709"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "cites"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# p2_shrincs coin puzzle and spend driver (rue-shrincs)

A Chia coin puzzle spendable only with a SHRINCS signature over a domain-separated hash of the delegated puzzle's tree hash and the coin ID (asserted on chain), and the Rust driver that builds its spends.

The puzzle's comments note that binding the coin ID prevents replay to other coins or networks, and that the delegated solution is not signed. This is the Chia analogue of a Bitcoin spending context; it does not use the 0xc2 leaf.

Location: `puzzles/p2_shrincs.rue` lines 1-30; `driver/src/puzzle.rs` lines 1-709 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `driver/src/puzzle.rs` `60a941d8…`, `puzzles/p2_shrincs.rue` `dcc64b71…`. The pin record lists no paths, so the blobs are not in the pins.
