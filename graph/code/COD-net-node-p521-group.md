---
id: "COD-net-node-p521-group"
type: "code-location"
title: "P-521 point arithmetic (bitcoin-dev p521.cpp)"
summary: "Points in affine and Jacobian coordinates for y^2 = x^3 - 3x + b: doubling, mixed addition (falling back to doubling, or infinity, when x coordinates match), conversion to affine, and lifting an x coordinate to the point with even y."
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
    lines: "353-431"
    symbol: "Affine; Jacobian; FromAffine; Double; AddAffine; ToAffine; LiftX"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/p521.cpp#L353-L431"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-net-node-p521-schnorr"
    note: "LiftX selects the even-y point in line 172. Point arithmetic supports the equation in lines 177–178."
  - type: "depends-on"
    target: "COD-net-node-p521-params"
    note: "LiftX reads CURVE_B for the curve equation."
  - type: "depends-on"
    target: "COD-net-node-p521-field"
    note: "LiftX checks the coordinate and square root. ToAffine uses field inversion."
license: "MIT"
---

# P-521 point arithmetic (bitcoin-dev p521.cpp)

Points in affine and Jacobian coordinates for y^2 = x^3 - 3x + b: doubling, mixed addition (falling back to doubling,
or infinity, when x coordinates match), conversion to affine, and lifting an x coordinate to the point with even y.

`LiftX` is the BIP 340-style x-only decoding that public keys and the Tripwire key rely on. A 66-byte x that is not
below p, or that has no square root on the right-hand side, has no point.

Location: `src/crypto/p521.cpp` lines 353-431 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party). P-521 is not part of SHRINCS, so no SHRINCS spec section covers this code; the node's own specification is
`doc/p2mr-pqc.md`. Blobs as listed in the pin record. Structural description in our own words; correctness is not
judged here.
