---
id: "COD-net-node-p521-params"
type: "code-location"
title: "P-521 parameters and 128-bit fallback (bitcoin-dev p521.cpp)"
summary: "The portable 128-bit integer used where the compiler has none, the limb layout (nine 58-bit limbs, the top one 57 bits), the curve constants b, Gx, Gy and n parsed from hex at compile time, and a helper reading bit i of a big-endian scalar."
authors: [23396902, 202880]
agent:
  tool: "codex"
  model: "gpt-6.3-astra"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/p521.cpp"
    blob: "bb13073c6608fbb56b3ed24eea569e7374ad8bae"
    lines: "18-120"
    symbol: "uint128_t (fallback); BITS; LIMBS; LIMB_BITS; ParseHex; CURVE_B; CURVE_GX; CURVE_GY; CURVE_N; GetBit"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/p521.cpp#L18-L120"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p521-schnorr"
    note: "The curve constants supply the generator G and the scalar bound n in lines 169–170 and 174–177."
license: "MIT"
---

# P-521 parameters and 128-bit fallback (bitcoin-dev p521.cpp)

The portable 128-bit integer used where the compiler has none, the limb layout (nine 58-bit limbs, the top one 57
bits), the curve constants b, Gx, Gy and n parsed from hex at compile time, and a helper reading bit i of a big-endian
scalar.

The fallback provides only the operations the field code needs (a 64-by-64-bit product, addition and a right shift)
for 32-bit targets and MSVC.

Location: `src/crypto/p521.cpp` lines 18-120 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party). P-521 is not part of SHRINCS, so no SHRINCS spec section covers this code; the node's own specification is
`doc/p2mr-pqc.md`. Blobs as listed in the pin record. Structural description in our own words; correctness is not
judged here.
