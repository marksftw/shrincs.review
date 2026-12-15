---
id: "SPC-shrincs-algorithms"
type: "spec-section"
title: "SHRINCS.md: SHRINCS algorithms"
summary: "The top-level algorithms: key generation, public key from secret key, stateful leaf selection, signing (stateful or stateless fallback, with ContextTooLong and InvalidFxmssStructure errors) and verification, which dispatches on the indicator byte and rejects malformed candidate inputs."
authors: [6456095, 23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.0"
created: "2026-12-10"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-bip"
    path: "SHRINCS.md"
    blob: "1fb1f2a88ff66f0932928de3b6bf37f8b3409f61"
    lines: "3017-3342"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L3017-L3342"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-shrincs-keys"
    note: "slices keys by the layout defined there"
  - type: "depends-on"
    target: "SPC-contexts"
    note: "binds ctx on both paths"
  - type: "depends-on"
    target: "SPC-fxmss"
    note: "calls fxmss_sign and fxmss_pubkey_from_sig"
  - type: "depends-on"
    target: "SPC-slh-dsa"
    note: "calls slh_dsa_sign and slh_dsa_verify"
  - type: "depends-on"
    target: "SPC-message-digests"
    note: "computes H_msg_sf for the stateful path"
  - type: "depends-on"
    target: "SPC-prfs"
    note: "derives the stateful randomizer with PRF_msg_sf"
  - type: "depends-on"
    target: "SPC-on-managing-state"
    note: "the caller's counter rules for state_ctr"
license: "MIT"
---

# SHRINCS algorithms

The top-level algorithms: key generation, public key from secret key, stateful leaf selection, signing (stateful or
stateless fallback, with ContextTooLong and InvalidFxmssStructure errors) and verification, which dispatches on the
indicator byte and rejects malformed candidate inputs.

- Location: `SHRINCS.md` lines 3017-3342 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading
  `#### SHRINCS Algorithms` is at line 3017 and the next section (`## On Signing Fallibility`) at line 3343.
  Algorithms: `shrincs_keygen` (3022), `shrincs_pubkey_from_seckey` (3072), `shrincs_sf_leaf_select` (3090),
  `shrincs_sign` (3139) and `shrincs_verify` (3244). The extent was checked against blob
  `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61` on 2026-12-11.
- `SPC-pubkey-from-seckey` (3072) and `SPC-leaf-select` (3090) pin two of its algorithms.
- Changed since R0 (lines 2912-3227): `shrincs_keygen` and `shrincs_sign` return `InvalidFxmssStructure` for depth
  zero. `shrincs_sign` takes `ctx` as any bytes and returns `ContextTooLong` above 255. `shrincs_verify` takes `ctx`
  and the public key as candidate byte strings and returns false for a context over 255 bytes or a key that is not 48
  bytes. The verifier's check for an indicator above `FXMSS_HEIGHT` is noted as unreachable.
- Review track: engineering.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
