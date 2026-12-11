---
id: "CON-message-digest"
type: "concept"
title: "Randomised message digest"
summary: "Before signing, the message, its context and the public key are hashed with a secret-derived randomizer, so an attacker cannot predict or steer which FORS key or WOTS+C digits a signature uses. SHRINCS has H_msg_sl (FIPS 205 H_msg) and H_msg_sf, which also binds the leaf."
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
    target: "SPC-message-digests"
  - type: "explains"
    target: "SPC-prfs"
  - type: "depends-on"
    target: "CON-hash-function"
  - type: "explains"
    target: "SPC-contexts"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8017"
    accessed: "2026-12-10"
license: "MIT"
---

# Randomised message digest

Hash-based signatures do not sign the message directly. They first compute a digest that decides
which one-time or few-time key is used and what it signs. If an attacker could choose messages that
steer that digest, it could aim many signatures at the same keys; a secret randomizer prevents this.

**Randomizer.** `R` is 16 bytes from a keyed PRF over the message. On the stateless path
`PRF_msg_sl = HMAC-SHA-256(sk_prf, opt_rand || M)`, with `opt_rand = pk_seed` (deterministic) or fresh
randomness (hedged), as in FIPS 205. On the stateful path `PRF_msg_sf` is HMAC under a different key
(`sk_prf` padded with `0xFF`) over `pk_seed || leaf || M` and is always deterministic, since each leaf
signs once. `R` travels in the signature so the verifier can recompute the digest.

**Context.** The message is first wrapped as `0x00 || len(ctx) || ctx || ...`, so signatures under
different contexts never share a digest input (`SPC-contexts`).

**Digests.**

- `H_msg_sl(R, pk_seed, sl_root, M)` is FIPS 205's `H_msg` for SHA-2: the first MGF1-SHA-256 block
  (RFC 8017) over `R || pk_seed || SHA-256(R || pk_seed || sl_root || M)`. Its first 24 bytes give the
  FORS digest, the hypertree tree index and the leaf index.
- `H_msg_sf(R, pk_seed, sf_root, leaf, M)` is SHRINCS-specific: it binds the leaf height and index in
  both the inner and outer hash, and its 32-byte output feeds the WOTS+C grinding hash.

Both bind the public key (`pk_seed` and a root) into the digest, which keeps a signature tied to the
key it was made under.
