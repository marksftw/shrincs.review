---
id: "COD-rue-puzzle-trees"
type: "code-location"
title: "Rue verifier: Merkle, FORS and hypertree (rue-shrincs)"
summary: "Authentication-path walking, FORS root recovery collected into a list and hashed with one spread sha256, and the hypertree walk over layers."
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
    path: "puzzles/shrincs.rue"
    lines: "86-114"
    symbol: "merkle"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/puzzles/shrincs.rue#L86-L114"
  - pin: "PIN-R0-impl-rue"
    path: "puzzles/shrincs.rue"
    lines: "149-179"
    symbol: "fors; hypertree"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/puzzles/shrincs.rue#L149-L179"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-xmss"
  - type: "implements"
    target: "SPC-fors"
  - type: "implements"
    target: "SPC-hypertree"
license: "MIT"
---

# Rue verifier: Merkle, FORS and hypertree (rue-shrincs)

Authentication-path walking, FORS root recovery collected into a list and hashed with one spread sha256, and the hypertree walk over layers.

Location: `puzzles/shrincs.rue` lines 86-114; `puzzles/shrincs.rue` lines 149-179 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `puzzles/shrincs.rue` `0127dee5…`. The pin record lists no paths, so the blobs are not in the pins.
