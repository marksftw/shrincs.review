---
id: "CON-wots-c"
type: "concept"
title: "WOTS+C (constant-sum WOTS with counter)"
summary: "A WOTS variant without checksum chains: the signer grinds a counter until the digest maps to digits with a fixed sum, so raising one digit forces another down. SHRINCS uses 32 base-16 digits summing to 240, a 16-bit counter and the smallest valid counter."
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
    target: "CON-wots"
  - type: "explains"
    target: "SPC-wots-c"
  - type: "explains"
    target: "SPC-h-grind"
  - type: "explains"
    target: "SPC-why-wots-c"
  - type: "explains"
    target: "SPC-signing-fallibility"
  - type: "depends-on"
    target: "CON-tweakable-hash"
  - type: "explains"
    target: "SPC-wots-chains"
sources:
  - url: "https://eprint.iacr.org/2022/778"
    accessed: "2026-12-10"
license: "MIT"
---

# WOTS+C (constant-sum WOTS with counter)

WOTS+C (Kudinov, Hülsing, Ronen and Yogev, "SPHINCS+C") replaces the checksum of WOTS-TW
(`CON-wots-tw`) with a rule on the digits themselves. The signer hashes the message digest together
with a counter and accepts the result only if its base-`w` digits add up to a fixed constant. Because
every valid digit vector has the same sum, an attacker who moves one chain forward (raising a digit)
would have to move another backward, which needs a preimage.

**In SHRINCS (stateful path).** 32 chains of 4 bits give 128 digit bits, read from the 16-byte output
of the grinding hash `H_grind`; the constant sum is 240, the most likely value, which about one
attempt in 66 (`2^-6.04`) reaches. The counter is 16 bits wide and goes into the first two bytes of
the signature, so signing fails only if all `2^16` counters miss, with probability below `2^-1450`.
The signer must use the smallest valid counter, so that signing the same message twice gives the same
signature; the verifier accepts any counter that yields the fixed sum.

**Effect.** Signatures are 32 chains instead of 35 and verification always takes `32 * 15 - 240 = 240`
chain steps. The digit vector carries 128 bits, so against a signer who controls the key, two messages
with the same vector cost only about `2^67.5` hash calls to find (FND-000020).
