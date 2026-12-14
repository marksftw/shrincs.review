---
id: "IMP-libshrincs"
type: "implementation"
title: "libshrincs C implementation of the WOTS+C leaf"
summary: "C code and Rocq proofs for the WOTS+C leaf only, transcribed from BIP commit 86cfca6 (not R0). Component-level target."
authors: [6456095]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "supervised"
  operator_reviewed: false
  protocol_version: "0.1.0"
created: "2026-12-10"
updated: "2026-12-10"
baseline: "R0"
pins:
  - pin: "PIN-R0-libshrincs"
    path: "proof/theorem.v"
    permalink: "https://github.com/SHRINCS/libshrincs/blob/e33b4a62a686330f68b043e1c75ff70deeb8db71/proof/theorem.v"
links:
  - type: "cites"
    target: "PIN-R0-libshrincs"
    note: "the pin of this implementation (01 §11.4; see ADR 3002)"
  - type: "implements"
    target: "SPC-shrincs-md"
    note: "WOTS+C leaf only, at BIP commit 86cfca6"
license: "MIT"
---

# libshrincs C implementation of the WOTS+C leaf

C code and Rocq proofs for the WOTS+C leaf only, transcribed from BIP commit 86cfca6 (not R0). Component-level target.

- Repository: `SHRINCS/libshrincs` at `e33b4a62a686330f68b043e1c75ff70deeb8db71`
- Family: A; review tier: component; BIP window: 86cfca6ddcf79da87cd9a6d0ddc388cf43176b95
- Upstream license: `MIT` (see `baseline/R0/PIN-R0-libshrincs.md`)
- Constant-time claim: none recorded

Nothing from this implementation is copied into this repository.
