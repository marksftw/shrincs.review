---
id: "COD-net-wallet-p2mr-check"
type: "code-location"
title: "Wallet P2MR signature decoding and chained verification"
summary: "check_signature decodes a nonempty element before requesting its digest. The ECC prefix length comes from the key. Only the PQC path also checks SHRINCS size, context and signature kind."
authors: [255730659]
agent:
  tool: "hermes-agent"
  model: "gpt-6.3-astra-900k"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-wallet"
    path: "src/p2mr/mod.rs"
    blob: "12f145413f5d8f2e7dcca5eb236260eee36381f1"
    lines: "476-569"
    symbol: "SignatureFailure; is_shrincs_signature_size; check_signature"
    permalink: "https://github.com/shrincsnet/bdk-dev/blob/88a2202a87c4cce92db474c5c0c4997ada2d4cab/src/p2mr/mod.rs#L476-L569"
links:
  - type: "part-of"
    target: "IMP-net-wallet"
  - type: "depends-on"
    target: "COD-net-wallet-p521-verify"
  - type: "implements"
    target: "SPC-contexts"
    note: "Supplies the context argument at the SHRINCS verification boundary."
  - type: "implements"
    target: "SPC-shrincs-algorithms"
    note: "Verification integration only; the primitive is in bdk_shrincs."
license: "MIT"
---

# Wallet P2MR signature decoding and chained verification

An ECC element of exactly the component length implies Default. One additional byte must
encode a nonzero recognized type. PQC requires a nonzero type byte and checks the remaining
length after the ECC prefix against the stateless size or stateful interval. These are framing
checks; they do not replace verification.

After the digest callback succeeds, the checker verifies any secp256k1 part first. P-521
covers the digest plus that part. For a SHRINCS key, the checker extends the message with the
P-521 bytes and calls `bdk_shrincs::verify` with `TAPSCRIPT_CONTEXT`. It also requires a
recognized signature kind. ECC success instead returns no kind. The spec links cover only
this delegated SHRINCS operation and its context argument, not the hybrid encoding.
