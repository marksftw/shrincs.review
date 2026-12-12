---
id: "COD-libshrincs-vector-gen"
type: "code-location"
title: "WOTS+C vector generation (libshrincs)"
summary: "A developer script that generates the WOTS+C known-answer vectors from the Python reference in a shrincs-bip checkout; the vectors are committed so the checks that read them need neither Python nor the reference."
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
    path: "test/spec/gen_vectors.py"
    lines: "1-213"
    symbol: "gen_vectors"
    permalink: "https://github.com/SHRINCS/libshrincs/blob/e33b4a62a686330f68b043e1c75ff70deeb8db71/test/spec/gen_vectors.py#L1-L213"
links:
  - type: "part-of"
    target: "IMP-libshrincs"
  - type: "cites"
    target: "SPC-wots-c"
  - type: "cites"
    target: "SPC-reference-implementation"
license: "MIT"
---

# WOTS+C vector generation (libshrincs)

A developer script that generates the WOTS+C known-answer vectors from the Python reference in a shrincs-bip checkout; the vectors are committed so the checks that read them need neither Python nor the reference.

This ties the C leaf to the reference at the BIP commit the library targets (`86cfca6`), not R0, so vectors regenerated at R0 may differ.

Location: `test/spec/gen_vectors.py` lines 1-213 of `SHRINCS/libshrincs` at `e33b4a62` (PIN-R0-libshrincs; upstream MIT). Structural description in our own words from its header comment; not run. Blob checked against the repository tree: `a91f8b6f…`. The pin record marks this path unverified, so no blob is pinned.
