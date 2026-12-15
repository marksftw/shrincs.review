---
id: "CON-shrincs"
type: "concept"
title: "SHRINCS (composite scheme)"
summary: "A hash-based signature proposed for Bitcoin: one 48-byte public key with a compact stateful path (FXMSS with WOTS+C, 548 to 4619 bytes) and a stateless fallback (SLH-DSA with a 2^40 budget, 5777 bytes), both built only on SHA-256. Either path verifies."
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
    target: "SPC-shrincs-md"
  - type: "explains"
    target: "SPC-overview"
  - type: "explains"
    target: "SPC-shrincs-composite"
  - type: "instance-of"
    target: "CON-digital-signature"
  - type: "depends-on"
    target: "CON-fxmss"
  - type: "depends-on"
    target: "CON-slh-dsa"
  - type: "depends-on"
    target: "CON-shrincs-keys"
  - type: "depends-on"
    target: "CON-state-counter"
  - type: "explains"
    target: "SPC-motivation"
  - type: "explains"
    target: "SPC-rationale"
sources:
  - url: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.FIPS.205"
    accessed: "2026-12-10"
license: "MIT"
---

# SHRINCS (composite scheme)

SHRINCS combines two hash-based signature schemes under one key (`CON-shrincs-keys`):

- **Stateful path.** FXMSS (`CON-fxmss`), a single flexible Merkle tree of WOTS+C one-time keys. The
  signer keeps a counter (`CON-state-counter`) and uses each leaf once. Signatures are 548 bytes at
  their smallest and at most 4619 bytes; verification costs at most 509 SHA-256 compressions.
- **Stateless path.** SLH-DSA (`CON-slh-dsa`) with a non-standard parameter set allowing `2^40`
  signatures per key: 5777-byte signatures, at most 2792 compressions to verify, no state.

A signature from either path verifies under the same 48-byte public key; the first byte tells the
verifier which path. Each path binds the other path's root into what it signs, and both use the
caller's context string. The signer uses the stateful path while its state is trustworthy and the
stateless path otherwise, for example after restoring a seed backup.

**Why.** SHA-256 is already part of Bitcoin, so SHRINCS adds no new hardness assumption; Bitcoin keys
are typically used a few times, so the stateful path makes those signatures many times smaller than
standard SLH-DSA (about 13 times smaller for the first one, counting the public key). It targets NIST
category 1, matching BIP340's roughly 128-bit classical level.

**Status at R0.** The scheme is specified in a draft BIP (`SHRINCS.md`) with a reference implementation
and an author-side, work-in-progress security analysis. Its Bitcoin integration, the CHECKSIGMUX
leaf version 0xc2, has no SHRINCS flag yet. Open review findings include the missing Bitcoin `ctx`
(FND-000005), sigops costing (FND-000006), seed derivation (FND-000018), message binding against
a malicious signer (FND-000020), quantum key-path exposure (FND-000009, FND-000021), and the QROM gap
in the analysis (FND-000014).
