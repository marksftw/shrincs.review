---
id: "CON-shrincs-flag-bip-placeholder"
type: "concept"
title: "Placeholder: SHRINCS flag assignment"
summary: "Placeholder for the future BIP that will assign SHRINCS a CHECKSIGMUX (leaf version 0xc2) scheme flag. Until it exists, a SHRINCS key cannot be used on chain, and its flag byte counts as reserved, which auto-succeeds. The BIP must fix the flag, verification, sigops cost, ctx and activation."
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
    target: "SPC-checksigmux-0xc2"
  - type: "explains"
    target: "SPC-checksigmux-bip340"
  - type: "depends-on"
    target: "CON-checksigmux"
sources:
  - url: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki"
    accessed: "2026-12-10"
  - url: "https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/schnorr-bip340.mediawiki"
    accessed: "2026-12-10"
license: "MIT"
---

# Placeholder: SHRINCS flag assignment

CHECKSIGMUX (`CON-checksigmux`) defines tapscript leaf version 0xc2, in which every public key starts
with a one-byte scheme flag. At the pinned commit no flag is defined for SHRINCS: all flag values are
reserved, and a signature check against a reserved flag succeeds unconditionally (an upgrade hook, as
with unknown key types in BIP 342). Wallets must never lock coins to a key with an undefined flag.

**What the SHRINCS flag BIP must contain**, according to the 0xc2 draft's requirements for scheme BIPs:

- a description of the scheme and references to its specification (`SHRINCS.md`);
- the flag byte assigned to it;
- a complete verification procedure over the signature, the key and the tapscript sighash;
- a strictly positive sigops cost, computed purely from the signature, key and message;
- activation parameters.

The pinned BIP 340 example (flag 0x02) shows the expected shape: key and signature size checks, the
message from BIP 341/342 with `key_version` set to the flag, then the scheme's own verification.

**Questions it will have to settle**, from the review so far:

- the exact `ctx` value SHRINCS verification uses under 0xc2 (FND-000005, `CON-ctx`);
- a sigops cost large enough to keep validation work per witness unit at today's level (FND-000006);
- how wallets should deploy it given P2TR key-path and sibling-leaf exposure (FND-000009, FND-000021).

This node should be replaced by one describing the BIP once it is written.
