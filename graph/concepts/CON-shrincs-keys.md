---
id: "CON-shrincs-keys"
type: "concept"
title: "SHRINCS key structure"
summary: "A 48-byte seed splits into sk_seed, sk_prf and pk_seed. The 48-byte public key is pk_seed, the stateless root and the stateful root; the 82-byte secret key adds the seeds and the FXMSS structure but no counter. Both slice down to valid SLH-DSA keys."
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
    target: "SPC-shrincs-keys"
  - type: "explains"
    target: "SPC-pubkey-from-seckey"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
license: "MIT"
---

# SHRINCS key structure

**Key generation.** `shrincs_keygen` takes a 48-byte random seed and a two-byte FXMSS structure
(shape and depth). The seed is cut into three 16-byte values:

- `sk_seed`: derives every one-time and few-time secret on both paths;
- `sk_prf`: keys the randomizer PRFs;
- `pk_seed`: the public seed, mixed into every hash call.

From `sk_seed` and `pk_seed` it computes `sl_root` (the SLH-DSA hypertree root) and, using the
structure, `sf_root` (the FXMSS root).

**Public key, 48 bytes:** `pk_seed || sl_root || sf_root`. Dropping `sf_root` leaves an SLH-DSA public
key. A stateful signature is checked against `sf_root`, a stateless one against `sl_root`, and each
path binds the other path's root into what it signs.

**Secret key, 82 bytes:** `sk_seed || sk_prf || pk_seed || sl_root || sf_structure || sf_root`.
Dropping the last 18 bytes leaves an SLH-DSA secret key. The structure bytes must be used as stored
when a key is imported.

**No counter.** The secret key does not record how many stateful signatures it has made. The counter
(`CON-state-counter`) lives separately, and a restored or imported key without correct state must sign
only on the stateless path.

**Open points.** One seed used with two structures yields keys that share the stateless key and its
budget (FND-000004), and the texts give no rule for deriving many keys from one backup or for keeping
`pk_seed` distinct between keys (FND-000018).
