---
id: "COD-net-node-p521-field"
type: "code-location"
title: "P-521 field arithmetic (bitcoin-dev p521.cpp)"
summary: "Arithmetic modulo the Mersenne prime 2^521 - 1 on nine 58-bit limbs with slack: carry and normalisation, add, subtract, multiply and square with reduction, inversion and square root by fixed exponentiation chains, and 66-byte parsing with a range check."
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
    lines: "122-351"
    symbol: "Fe; Carry; Normalize; Add; Sub; Reduce; Mul; Sqr; MulPow2; IsZero; IsOdd; Negate; SqrN; Pow2_519m1; Inverse; Sqrt; FeFromBytes; FeFromConstant; FeToBytes"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/p521.cpp#L122-L351"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p521-schnorr"
    note: "The coordinate decoder enforces the field bound in lines 169–175 and the encoder supplies x(R) for line 178."
  - type: "depends-on"
    target: "COD-net-node-p521-params"
    note: "Field operations use the limb widths and wide integer type. Decoding uses GetBit."
license: "MIT"
---

# P-521 field arithmetic (bitcoin-dev p521.cpp)

Arithmetic modulo the Mersenne prime 2^521 - 1 on nine 58-bit limbs with slack: carry and normalisation, add,
subtract, multiply and square with reduction, inversion and square root by fixed exponentiation chains, and 66-byte
parsing with a range check.

Limbs may exceed their width between operations, so comparison and serialisation normalise first.
`FeFromBytes` (318–332) rejects a first byte above 1 and the all-ones 521-bit value. These checks
enforce the same field bound on the public key's x coordinate and the signature's `r`.

The two exponentiations take different paths. `Inverse` (304–308) uses `Pow2_519m1`, squares twice
and multiplies by the input to reach the exponent `4 × (2^519 − 1) + 1 = p − 2`. `Sqrt` (310–316)
squares the input 519 times to reach `(p + 1) / 4 = 2^519`. It returns a root only if squaring that
candidate recovers the input.

Location: `src/crypto/p521.cpp` lines 122-351 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party). P-521 is not part of SHRINCS, so no SHRINCS spec section covers this code; the node's own specification is
`doc/p2mr-pqc.md`. Blobs as listed in the pin record. Structural description in our own words; correctness is not
judged here.
