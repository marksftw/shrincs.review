---
id: "SPC-slh-dsa"
type: "spec-section"
title: "SHRINCS.md: SLH-DSA stateless path"
summary: "The stateless path as SLH-DSA with custom parameters: digest computation and index extraction, signing with a FORS signature under a hypertree signature, and verification against sl_root."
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
    lines: "2758-2925"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/4a01ad55578d83931ffa4b29f6a8931691725a12/SHRINCS.md#L2758-L2925"
links:
  - type: "part-of"
    target: "SPC-shrincs-md"
  - type: "depends-on"
    target: "SPC-fors"
    note: "signs the digest with FORS"
  - type: "depends-on"
    target: "SPC-hypertree"
    note: "certifies the FORS key with the hypertree"
  - type: "depends-on"
    target: "SPC-message-digests"
    note: "computes the digest with H_msg_sl"
  - type: "depends-on"
    target: "SPC-prfs"
    note: "derives the randomizer with PRF_msg_sl"
  - type: "depends-on"
    target: "SPC-derived-constants"
    note: "signature and digest-field sizes"
  - type: "depends-on"
    target: "SPC-stateless-parameters"
license: "MIT"
---

# SLH-DSA stateless path

The stateless path as SLH-DSA with custom parameters: digest computation and index extraction, signing with a FORS
signature under a hypertree signature, and verification against sl_root.

- Location: `SHRINCS.md` lines 2758-2925 at R1 (`PIN-R1-bip`, commit `4a01ad55578d`). The heading is at line 2758 and
  the next section ("SHRINCS") starts at line 2926. Subsections: `slh_dsa_digest_message` (2783), `slh_dsa_sign`
  (2822) and `slh_dsa_verify` (2879). The extent was checked against blob `1fb1f2a88ff66f0932928de3b6bf37f8b3409f61`
  on 2026-12-11.
- Uses: `H_msg_sl`, `PRF_msg_sl`, `fors_sign`, `fors_pubkey_from_sig`, `hypertree_sign`, `hypertree_verify`,
  `SPHX_XMSS_HEIGHT` from the stateless parameters, and `FORS_DIGEST_SIZE`, `SPHX_SIGNATURE_SIZE` and the digest-split
  sizes from the derived constants.
- Changed since R0 (lines 2663-2830): the three functions' `message` inputs are now typed with explicit maximum
  lengths derived from the SHA-256 and HMAC-SHA256 input limits (for example `2**61 - 1 - 48` bytes for the digest),
  where R0 said only "variable-length". The algorithms are unchanged.
- Review track: cryptography.

This description is our own summary and makes no judgement about correctness. Read the pinned text before relying on it.
