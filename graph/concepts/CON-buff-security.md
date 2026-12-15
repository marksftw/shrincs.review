---
id: "CON-buff-security"
type: "concept"
title: "BUFF security properties"
summary: "Beyond UnForgeability Features (Cremers et al., 2021): exclusive ownership (conservative and destructive), message-bound signatures and non-resignability, which matter when an adversary controls or chooses keys. In SHRINCS message binding reaches only about 2^67.5 on the stateful path."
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
    target: "SPC-shrincs-composite"
  - type: "explains"
    target: "SPC-shrincs-keys"
  - type: "cites"
    target: "PIN-R0-sa"
sources:
  - url: "https://eprint.iacr.org/2020/1525"
    accessed: "2026-12-10"
license: "MIT"
---

# BUFF security properties

Ordinary unforgeability (EUF-CMA, `CON-digital-signature`) assumes honestly generated keys. Cremers,
Düzlü, Fiedler, Fischlin and Janson ("BUFFing signature schemes beyond unforgeability and the case of
post-quantum signatures", ePrint 2020/1525) name the properties that matter when an adversary may
choose or control keys:

- **Conservative exclusive ownership (S-CEO).** Given an honest signature, no one can find a different
  public key under which the same signature verifies for the same message.
- **Destructive exclusive ownership (S-DEO).** The same, but for a different message as well. A scheme
  can have one of these without the other.
- **Message-bound signatures (MBS).** Even a signer who chose the key cannot make one signature that
  verifies for two different messages.
- **Non-resignability (NR).** Someone who sees a signature but not the message cannot produce a
  signature on that message under another key.

Hashing the public key into the signed digest with a collision-resistant hash (the "BUFF transform")
gives most of these; with `n`-bit hash outputs, collision-type properties are capped by the birthday
bound of about `2^(n/2)`.

**In SHRINCS** (`n = 128`, `CON-shrincs-keys`). Both paths bind every public-key part into what they
sign or check, so exclusive ownership costs preimage-type work, about `2^128`. Message binding is
weaker: the stateful signature depends on the message only through a 128-bit WOTS+C digit vector, so
a malicious signer finds two messages one signature verifies for with about `2^67.5` hash calls; the
stateless path binds 175 digest bits, about `2^87.5` (FND-000020). BIP340 binds messages to about
`2^128`. None of the pinned analysis documents (PIN-R0-sa) states a BUFF property; non-resignability is
not yet analysed.
