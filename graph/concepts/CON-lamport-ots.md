---
id: "CON-lamport-ots"
type: "concept"
title: "Lamport one-time signature"
summary: "The original hash-based one-time signature (Lamport, 1979): the secret key is two random values per message bit, the public key their hashes, and a signature reveals one value per bit. Secure for one message only; WOTS refines it with hash chains to shrink signatures."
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
  - type: "instance-of"
    target: "CON-digital-signature"
  - type: "explains"
    target: "SPC-wots-schemes"
  - type: "depends-on"
    target: "CON-hash-function"
  - type: "explains"
    target: "SPC-wots-informal"
sources:
  - url: "https://www.microsoft.com/en-us/research/publication/constructing-digital-signatures-one-way-function/"
    accessed: "2026-12-10"
license: "MIT"
---

# Lamport one-time signature

Lamport's one-time signature ("Constructing Digital Signatures from a One Way Function", SRI
report CSL-98, 1979) uses nothing but a one-way hash function.

- **Key generation.** For each bit of the (hashed) message, pick two random secrets, one for bit 0
  and one for bit 1. The public key is the hashes of all of them.
- **Signing.** For each message bit, reveal the secret for that bit's value.
- **Verification.** Hash each revealed secret and compare with the matching half of the public key.

Forging a signature on a different message means revealing, for some bit, the secret that was not
published, which is a preimage of its hash. After two signatures on different messages, though, both
secrets are known for every bit where the messages differ, so an observer can sign mixtures of them:
the key is safe for **one** message only.

For an `n`-bit digest and `n`-bit hashes the signature is `n * n` bits and the public key twice
that, which is why practical schemes use WOTS (`CON-wots`), which refines Lamport by signing several
bits per hash chain and adding a checksum or fixed digit sum. SHRINCS does not use Lamport directly;
it introduces WOTS from it.
