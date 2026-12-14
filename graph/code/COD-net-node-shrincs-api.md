---
id: "COD-net-node-shrincs-api"
type: "code-location"
title: "SHRINCS verifier public API and size constants (bitcoin-dev shrincs.h)"
summary: "The node's whole SHRINCS interface: one function, shrincs::Verify(message, sig, ctx, pubkey), and six size constants (48-byte key, stateful 548 to 4619 bytes, stateless 5777, context at most 255). The header names spec commit f6ec72b and says only verification exists."
authors: [69010457]
agent:
  tool: "claude-code"
  model: "claude-fable-5-2"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-11"
updated: "2026-12-11"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "src/crypto/shrincs.h"
    blob: "16941605aee7d1070b8108bc58901f2144aadc83"
    lines: "11-50"
    symbol: "namespace shrincs: PUBKEY_SIZE; STATEFUL_SIGNATURE_SIZE_MIN; STATEFUL_SIGNATURE_SIZE_MAX; STATELESS_SIGNATURE_SIZE; SIGNATURE_SIZE_MAX; CONTEXT_SIZE_MAX; Verify"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.h#L11-L50"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-shrincs-keys"
  - type: "implements"
    target: "SPC-derived-constants"
  - type: "implements"
    target: "SPC-contexts"
license: "MIT"
---
# SHRINCS verifier public API and size constants (bitcoin-dev shrincs.h)

The node's whole SHRINCS interface: one function, shrincs::Verify(message, sig, ctx, pubkey), and six size constants
(48-byte key, stateful 548 to 4619 bytes, stateless 5777, context at most 255). The header names spec commit f6ec72b
and says only verification exists.

The header declares nothing else: no key generation, no signing, no state. Its comment gives the key layout as
pk_seed, sl_root, sf_root and promises that malformed input of any size makes Verify return false and never raises an
error.

- `PUBKEY_SIZE` 48 is the public key of the spec's key section.
- `STATEFUL_SIGNATURE_SIZE_MIN` 548 and `STATEFUL_SIGNATURE_SIZE_MAX` 4619 are the spec's
  `SHRINCS_SF_SIGNATURE_SIZE_MIN` and `SHRINCS_SF_SIGNATURE_SIZE_MAX`.
- `STATELESS_SIGNATURE_SIZE` 5777 is `SHRINCS_SL_SIGNATURE_SIZE`; `SIGNATURE_SIZE_MAX` is an alias for it and has no
  spec name.
- `CONTEXT_SIZE_MAX` 255 is the context limit, which the spec writes as a literal.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): the five named values are the same in both. Three `static_assert`s in `src/crypto/shrincs.cpp` (see
`COD-net-node-shrincs-params`) tie the three signature sizes to the parameters. At the pin,
`src/script/interpreter.cpp` (blob `2f398930`) uses the constants in its own size assertions at lines 362-369 and in a
size pre-check at line 1887, and calls Verify once, at line 1875, with an empty context.

Location: `src/crypto/shrincs.h` lines 11-50 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
