---
id: "COD-rue-puzzle-verify"
type: "code-location"
title: "Rue verifier: stateful, stateless and entry (rue-shrincs)"
summary: "The stateful and stateless branches and the exported verify_shrincs entry over public key, 32-byte message hash and signature, plus a standalone puzzle wrapping it with the same interface as chialisp-shrincs verify.clsp."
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
    lines: "115-148"
    symbol: "stateful"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/puzzles/shrincs.rue#L115-L148"
  - pin: "PIN-R0-impl-rue"
    path: "puzzles/shrincs.rue"
    lines: "180-222"
    symbol: "stateless; verify_shrincs"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/puzzles/shrincs.rue#L180-L222"
  - pin: "PIN-R0-impl-rue"
    path: "puzzles/verify.rue"
    lines: "1-8"
    symbol: "main"
    permalink: "https://github.com/Rigidity/rue-shrincs/blob/fd732341731364bc2963dcf75276d983432d0a45/puzzles/verify.rue#L1-L8"
links:
  - type: "part-of"
    target: "IMP-impl-rue"
  - type: "implements"
    target: "SPC-fxmss"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-shrincs-composite"
license: "MIT"
---

# Rue verifier: stateful, stateless and entry (rue-shrincs)

The stateful and stateless branches and the exported verify_shrincs entry over public key, 32-byte message hash and signature, plus a standalone puzzle wrapping it with the same interface as chialisp-shrincs verify.clsp.

Location: `puzzles/shrincs.rue` lines 115-148; `puzzles/shrincs.rue` lines 180-222; `puzzles/verify.rue` lines 1-8 of `Rigidity/rue-shrincs` at `fd732341` (PIN-R0-impl-rue; BIP window `a5891ec5`; upstream Apache-2.0). Structural description in our own words from module comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `puzzles/shrincs.rue` `0127dee5…`, `puzzles/verify.rue` `5e987db0…`. The pin record lists no paths, so the blobs are not in the pins.
