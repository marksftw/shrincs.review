---
id: "COD-net-node-p521-field"
type: "code-location"
title: "P-521 field arithmetic (bitcoin-dev p521.cpp)"
summary: "Arithmetic modulo the Mersenne prime 2^521 - 1 on nine 58-bit limbs with slack: carry and normalisation, add, subtract, multiply and square with reduction, inversion and square root by fixed exponentiation chains, and 66-byte parsing with a range check."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/p521.cpp"
    blob: "bb13073c6608fbb56b3ed24eea569e7374ad8bae"
    lines: "122-351"
    symbol: "Fe; Carry; Normalize; Add; Sub; Reduce; Mul; Sqr; MulPow2; IsZero; IsOdd; Negate; SqrN; Pow2_519m1; Inverse; Sqrt; FeFromBytes; FeFromConstant; FeToBytes"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/p521.cpp#L122-L351"
links:
  - type: "part-of"
    target: "IMP-net-node"
license: "MIT"
---

# P-521 field arithmetic (bitcoin-dev p521.cpp)

Arithmetic modulo the Mersenne prime 2^521 - 1 on nine 58-bit limbs with slack: carry and normalisation, add,
subtract, multiply and square with reduction, inversion and square root by fixed exponentiation chains, and 66-byte
parsing with a range check.

Limbs may exceed 58 bits between operations, so comparison and serialisation normalise first. Inversion uses Fermat's
exponent p - 2, and the square root uses (p + 1) / 4 because p is 3 mod 4; both are built from a shared chain for
2^519 - 1. Parsing rejects values at or above p.

Location: `src/crypto/p521.cpp` lines 122-351 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party). P-521 is not part of SHRINCS, so no SHRINCS spec section covers this code; the node's own specification is
`doc/p2mr-pqc.md`. Blobs as listed in the pin record. Structural description in our own words; correctness is not
judged here.
