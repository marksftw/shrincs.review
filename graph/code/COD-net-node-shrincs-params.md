---
id: "COD-net-node-shrincs-params"
type: "code-location"
title: "SHRINCS parameters and derived sizes (bitcoin-dev shrincs.cpp)"
summary: "Compile-time parameters of the verifier: N = 16, 4-bit Winternitz chains, the stateless set (5 layers of height 9, 10 FORS trees of height 13, 35 WOTS-TW chains), the stateful set (FXMSS height 255, 64-bit index, 32 chains, sum 240), derived sizes, and four static_asserts."
authors: [69010457]
agent:
  tool: "claude-code"
  model: "claude-fable-5-2"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.cpp"
    blob: "74d6838f409dd5d9856c448f94de7663683cc78b"
    lines: "19-56"
    symbol: "N; WOTS_CHAIN_BITS; WOTS_CHAIN_MAX; SPHX_*; WOTS_TW_*; HYPERTREE_SIGNATURE_SIZE; FORS_*; FXMSS_HEIGHT; FXMSS_INDEX_BITS; WOTS_C_*; static_asserts"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L19-L56"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-parameters"
  - type: "implements"
    target: "SPC-stateless-parameters"
  - type: "implements"
    target: "SPC-derived-constants"
license: "MIT"
---
# SHRINCS parameters and derived sizes (bitcoin-dev shrincs.cpp)

Compile-time parameters of the verifier: N = 16, 4-bit Winternitz chains, the stateless set (5 layers of height 9, 10
FORS trees of height 13, 35 WOTS-TW chains), the stateful set (FXMSS height 255, 64-bit index, 32 chains, sum 240),
derived sizes, and four static_asserts.

All constants live in an anonymous namespace and use the spec's names, with these differences:

- One `WOTS_CHAIN_BITS` (4) and one `WOTS_CHAIN_MAX` (15) serve both schemes; the spec has separate
  `WOTS_C_CHAIN_BITS` and `WOTS_TW_CHAIN_BITS`, both 4.
- `N` (16) is named here; the spec leaves the hash length unnamed.
- `WOTS_TW_CHAIN_COUNT1` (32), `WOTS_TW_CHAIN_COUNT2` (3) and `WOTS_C_CONSTANT_SUM` (240) are literals; the spec
  derives them by formula. The other derived sizes are written as the spec's formulas.
- `BXMSS_MAX_DEPTH`, `FXMSS_SIGNATURE_SIZE_MIN`, `FXMSS_SIGNATURE_SIZE_MAX` and `SPHX_DIGEST_PREFIX_SIZE` are not
  defined. The verifier needs no shape limit, and the other three appear only as inline sums.

The four `static_assert`s state that 1 + 5776 is the stateless size 5777, that 1 + 16 + 1 + 2 + 512 + 16 is the
stateful minimum 548, that 1 + 16 + 8 + 2 + 512 + 16 * 255 is the stateful maximum 4619, and that the 17 + 5 + 2
digest bytes consumed on the stateless path fit in one SHA-256 output.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): every value equals the spec tables in both (FORS signature 2240, XMSS layer signature 704, hypertree
signature 3520, SLH-DSA signature 5776, tree index 36 bits in 5 bytes, leaf index 2 bytes). The arithmetic of the four
assertions was recomputed by hand.

Location: `src/crypto/shrincs.cpp` lines 19-56 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
