---
id: "CON-digital-signature"
type: "concept"
title: "Digital signature"
summary: "Three algorithms (key generation, signing, verification): signatures made with the secret key always verify under the public key, and without the secret key no one can make a valid signature on a new message, even after seeing signatures on messages of their choice (EUF-CMA)."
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
  - type: "explains"
    target: "SPC-abstract"
  - type: "explains"
    target: "SPC-motivation"
  - type: "explains"
    target: "SPC-shrincs-composite"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.186-5"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.1137/0217017"
    accessed: "2026-12-10"
license: "MIT"
---

# Digital signature

A digital signature scheme is three algorithms:

- **Key generation** produces a secret key and a public key.
- **Signing** takes the secret key and a message and outputs a signature.
- **Verification** takes the public key, a message and a signature and accepts or rejects.

**Correctness** means every signature produced honestly verifies. **Security** is usually stated as
existential unforgeability under chosen-message attack (EUF-CMA, Goldwasser, Micali and Rivest): an
adversary who may ask for signatures on messages of its choice still cannot produce a valid signature
on any message it did not ask about. Strong unforgeability (SUF-CMA) also forbids a new signature on a
message that was already signed. Properties that matter when the adversary controls a key, such as
exclusive ownership and message binding, go beyond unforgeability; see `CON-buff-security`.

Schemes differ in how many messages one key pair may sign. A one-time scheme such as Lamport or
Winternitz (`CON-lamport-ots`) is secure for a single message; a few-time scheme such as FORS degrades
gracefully over a bounded number; many-time hash-based schemes are built from these by arranging
many one-time keys under one root, either **stateful** (the signer must never reuse a one-time key,
`CON-stateful-hbs`) or **stateless** (the key is chosen pseudorandomly from a huge set, as in SLH-DSA,
`CON-slh-dsa`).

SHRINCS (`CON-shrincs`) is one scheme with both kinds of signing path under a single public key: a
signature from either path verifies.

Standard references: FIPS 186-5 (the NIST Digital Signature Standard), FIPS 205 (SLH-DSA), and
Goldwasser, Micali and Rivest, "A Digital Signature Scheme Secure Against Adaptive Chosen-Message
Attacks" (SIAM J. Computing, 1988).
