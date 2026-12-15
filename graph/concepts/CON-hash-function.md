---
id: "CON-hash-function"
type: "concept"
title: "Cryptographic hash function"
summary: "A public function from inputs of any length to a fixed-length output, assumed one-way, second-preimage resistant and collision resistant. SHRINCS uses only SHA-256: truncated to 16 bytes in its tweakable hashes and PRFs, and in full for message digests."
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
    target: "SPC-hash-and-prf-functions"
  - type: "explains"
    target: "SPC-why-sha256"
  - type: "explains"
    target: "SPC-padding"
  - type: "explains"
    target: "SPC-prfs"
  - type: "explains"
    target: "SPC-message-digests"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.180-4"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc2104"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
license: "MIT"
---

# Cryptographic hash function

A cryptographic hash function maps an input of any length (up to a large limit) to a short output of
fixed length. Three properties are usually asked of it:

- **Preimage resistance (one-wayness):** given an output, finding any input that maps to it is
  infeasible.
- **Second-preimage resistance:** given one input, finding a different input with the same output is
  infeasible.
- **Collision resistance:** finding any two inputs with the same output is infeasible. For an `n`-bit
  output the generic cost is about `2^(n/2)` (the birthday bound), against about `2^n` for the first two.

Hash-based signatures rely on these properties alone, which is why the specification describes
SHRINCS as resting on the security of its hash function.

**In SHRINCS** the only hash function is SHA-256 (FIPS 180-4), which Bitcoin already uses. It appears
in three roles:

- **Tweakable hashes** (`F`, `H`, `T_*`, `H_grind`) and the secret-deriving `PRF`: SHA-256 of a public
  seed, a 22-byte address and the input, truncated to 16 bytes (`n = 128` bits). See
  `CON-tweakable-hash`.
- **Keyed PRFs for randomizers** (`PRF_msg_sl`, `PRF_msg_sf`): HMAC-SHA-256 (RFC 2104), truncated to 16
  bytes.
- **Message digests** (`H_msg_sl`, `H_msg_sf`): full 32-byte SHA-256 outputs, of which the signing
  algorithms consume a prefix. See `CON-message-digest`.

Truncating to 128 bits keeps preimage-type security near the 128-bit level but puts collision-type
properties at the birthday bound of about `2^64`, which matters for properties against a malicious
signer (see `CON-buff-security`).
