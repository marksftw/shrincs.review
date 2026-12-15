---
id: "CON-wots"
type: "concept"
title: "Winternitz one-time signature (WOTS)"
summary: "A hash-based one-time signature: the message is split into base-w digits and each digit is signed by revealing a point partway along a hash chain. A checksum (WOTS-TW) or a fixed digit sum (WOTS+C) stops anyone from moving chains forward. SHRINCS uses w = 16."
authors: [6456095, 3104223]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
links:
  - type: "refines"
    target: "CON-lamport-ots"
  - type: "instance-of"
    target: "CON-digital-signature"
  - type: "depends-on"
    target: "CON-hash-function"
  - type: "explains"
    target: "SPC-wots-informal"
  - type: "explains"
    target: "SPC-wots-chains"
  - type: "explains"
    target: "SPC-base-2b"
  - type: "explains"
    target: "SPC-wots-schemes"
sources:
  - url: "https://www.rfc-editor.org/rfc/rfc8391"
    accessed: "2026-12-10"
  - url: "https://eprint.iacr.org/2017/965"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
license: "MIT"
---

# Winternitz one-time signature (WOTS)

WOTS generalizes the Lamport one-time signature (`CON-lamport-ots`). Instead of one secret per
message bit, it uses one hash chain per base-`w` digit of the message.

- **Key generation.** For each chain, derive a secret start value and apply the hash `w - 1` times;
  the chain ends together form (or are compressed into) the public key.
- **Signing.** Split the message digest into base-`w` digits; for a digit `d`, reveal the value
  after `d` hash steps.
- **Verification.** From each revealed value, apply the remaining `w - 1 - d` steps and check that
  the results give the public key.

Anyone can move a revealed value further along its chain, which would sign a larger digit. WOTS
prevents this with an extra condition: a **checksum** over the digits, signed with extra chains, that
would have to decrease (WOTS-TW, `CON-wots-tw`), or a **fixed digit sum** that the signer reaches by
grinding a counter (WOTS+C, `CON-wots-c`). Either way, raising one digit forces another to fall,
which needs a preimage.

A WOTS key is one-time: two signatures under one key reveal values at different positions on the
same chains, and an observer can then combine them into a forgery. Larger `w` gives fewer chains and
shorter signatures at the cost of more hashing.

**In SHRINCS** `w = 16` (4 bits per chain). The stateless path uses WOTS-TW with 35 chains (32 for the
message, 3 for the checksum), as in FIPS 205; the stateful path uses WOTS+C with 32 chains and a digit
sum of 240. Each chain step is a tweakable hash call addressed by its position (`CON-tweakable-hash`).

References: RFC 8391 (WOTS+ in XMSS), Hülsing, "WOTS+ — Shorter Signatures for Hash-Based Signature
Schemes" (ePrint 2017/965), and FIPS 205.
