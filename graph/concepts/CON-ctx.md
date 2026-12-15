---
id: "CON-ctx"
type: "concept"
title: "Signature context string"
summary: "A caller-chosen string of up to 255 bytes, encoded as 0x00, its length, then the string, in front of every signed message (as in FIPS 205), so a signature made for one context never verifies under another. SHRINCS has no normative value for Bitcoin yet."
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
    target: "SPC-contexts"
  - type: "explains"
    target: "SPC-checksigmux-0xc2"
  - type: "depends-on"
    target: "CON-message-digest"
sources:
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
license: "MIT"
---

# Signature context string

A context string separates uses of one key: a signature made for one protocol or purpose should not
be valid in another. FIPS 205 (and FIPS 204) introduced it for SLH-DSA and ML-DSA; SHRINCS takes it
over on both of its paths.

**Encoding.** The signed message becomes `0x00 || len(ctx) || ctx || ...`, with `len(ctx)` in one
byte, so `ctx` is at most 255 bytes. The first byte is a domain separator (pure signing); the length
byte makes the encoding injective, so two different contexts can never produce the same input to the
message digest (`CON-message-digest`).

**In SHRINCS.** The stateless path passes `ctx` unchanged to SLH-DSA, which builds this prefix in front
of `sf_root || M`; the stateful path builds the same prefix in front of `sl_root || M`. A verifier must
use exactly the `ctx` the signer used.

**Choosing a value.** The specification says `ctx` is typically a constant of the calling protocol and
gives `b"bitcoin-tx"` only as an example; the pinned analysis assumes the empty string as default.
For Bitcoin's CHECKSIGMUX leaf version 0xc2 nothing fixes the value yet, so implementations could
differ (FND-000005). An empty `ctx` also leaves no separation from other uses of the same key.
