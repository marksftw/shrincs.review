---
id: "CON-checksigmux"
type: "concept"
title: "CHECKSIGMUX"
summary: "A draft tapscript leaf version (0xc2) in which every public key starts with a scheme flag byte that selects the signature algorithm, so new schemes such as SHRINCS can be added by soft fork. Schemes set their own sigops cost; undefined flags auto-succeed. No SHRINCS flag yet."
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
    target: "SPC-checksigmux"
  - type: "explains"
    target: "SPC-checksigmux-0xc2"
  - type: "explains"
    target: "SPC-checksigmux-bip340"
sources:
  - url: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki"
    accessed: "2026-12-10"
  - url: "https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki"
    accessed: "2026-12-10"
  - url: "https://github.com/bitcoin/bips/blob/master/bip-0342.mediawiki"
    accessed: "2026-12-10"
license: "MIT"
---

# CHECKSIGMUX

CHECKSIGMUX (draft, pinned as PIN-R0-csm) defines a new tapscript **leaf version 0xc2** under BIP 341
and BIP 342. It keeps tapscript as it is except for signature checking:

- **Flag-prefixed keys.** `OP_CHECKSIG`, `OP_CHECKSIGVERIFY` and `OP_CHECKSIGADD` read the first byte of
  the public key as a scheme flag and verify with that scheme's algorithm. Because the flag is part
  of the committed key, a spender cannot switch a key to a weaker scheme.
- **Reserved flags.** Every flag without a scheme BIP is reserved and its signature checks succeed, as
  an upgrade hook; no flags are defined in the draft itself, and the companion BIP 340 document takes
  0x02 for Schnorr.
- **Signature message.** The BIP 341/342 sighash with `key_version` set to the flag (separating
  schemes) and an explicit, mandatory sighash byte; the tapleaf hash separates 0xc0 and 0xc2 leaves.
- **Resources.** Stack elements up to 6000 bytes (for post-quantum signatures); the sigops budget is
  still 50 plus the witness size, but each defined scheme supplies its own cost, debited after
  verification.

**For SHRINCS** a flag BIP is still needed (`CON-shrincs-flag-bip-placeholder`). Review so far has
raised: no normative `ctx` for SHRINCS under 0xc2 (FND-000005); scheme costs need not bound repeated
verification work (FND-000006); P2TR key paths and sibling 0xc0 leaves stay open to an ECDLP-capable
adversary (FND-000009, FND-000021); and the BIP 340 example accepts 64-byte signatures with an
implicit sighash byte that the parent draft forbids (open question in COV-LSE-000011).
