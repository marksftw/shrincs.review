---
id: "COD-libshrincs-theorems"
type: "code-location"
title: "Main theorems (libshrincs proof)"
summary: "The Rocq file stating the development's two main theorems: functional correctness, C refinement and a one-time security bound for the WOTS+C leaf (line 32), and correctness of the C SHA-256 (line 85)."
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
  - pin: "PIN-R0-libshrincs"
    path: "proof/theorem.v"
    lines: "1-87"
    symbol: "shrincs_correct_and_secure; sha256_c_correct"
    permalink: "https://github.com/SHRINCS/libshrincs/blob/e33b4a62a686330f68b043e1c75ff70deeb8db71/proof/theorem.v#L1-L87"
links:
  - type: "part-of"
    target: "IMP-libshrincs"
  - type: "cites"
    target: "SPC-wots-c"
  - type: "cites"
    target: "CON-formal-verification-map"
license: "MIT"
---

# Main theorems (libshrincs proof)

The Rocq file stating the development's two main theorems: functional correctness, C refinement and a one-time security bound for the WOTS+C leaf (line 32), and correctness of the C SHA-256 (line 85).

The pin record marks this path unverified; the theorems were located by reading only, and no Rocq or Lean was run. The development covers the leaf only, not FXMSS.

Location: `proof/theorem.v` lines 1-87 of `SHRINCS/libshrincs` at `e33b4a62` (PIN-R0-libshrincs; BIP window `86cfca6`; upstream MIT). Structural description in our own words from comments and declarations; correctness is not reviewed and no code is copied. Blobs checked against the repository tree: `proof/theorem.v` `f74d3d14…`. The pin record marks this path unverified, so no blob is pinned.
