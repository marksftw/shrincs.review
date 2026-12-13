---
id: "COD-net-node-shrincs-verify"
type: "code-location"
title: "shrincs::Verify: indicator dispatch, stateful parsing and H_msg_sf (bitcoin-dev shrincs.cpp)"
summary: "Verify rejects a key that is not 48 bytes, a context over 255 bytes and an empty signature, then dispatches on byte 0: 255 is stateless, anything else is the stateful leaf height. The stateful branch checks one exact length, reads a 1 to 8 byte leaf index, bounds it, and computes H_msg_sf inline."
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
    path: "src/crypto/shrincs.cpp"
    blob: "74d6838f409dd5d9856c448f94de7663683cc78b"
    lines: "335-381"
    symbol: "shrincs::Verify"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L335-L381"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-shrincs-algorithms"
  - type: "implements"
    target: "SPC-shrincs-keys"
  - type: "implements"
    target: "SPC-message-digests"
  - type: "implements"
    target: "SPC-contexts"
follow_ups:
  - title: "Should SHRINCSNET consensus accept stateful leaf positions that neither prescribed FXMSS shape can produce?"
    question: "At PIN-R1-net-node, shrincs::Verify accepts a WOTS+C leaf at any height 0-254 with any index below 2^min(depth, 64). At R1 the unbalanced shape signs only at index 0 or 1, and the balanced shape only at depths up to 64. Every other position (for example depth 100, index 5) can come only from a custom shape, which R1 permits but advises against. Is accepting all of these positions in consensus a deliberate choice, and do the wallet, miniscript and explorer components of the stack handle a spend signed at such a position the same way the node does?"
    why: "A consensus rule can later be narrowed by a soft fork, but widening it needs a hard fork, so the accepted set should be chosen on purpose and not inherited from a shape-agnostic library function. Positions outside the prescribed shapes are among the least tested inputs (FND-000148 lists the missing vectors) and may not be modelled by signers and state-tracking tools built around the two prescribed shapes. If components disagree about which positions are valid, a spend that is valid in consensus could be rejected, mis-decoded or unsignable elsewhere in the stack."
    targets: ["SPC-fxmss-shapes", "SPC-shrincs-algorithms", "IMP-net-node"]
    severity_guess: "informational"
    suggested_kind: "lead-research"
license: "MIT"
---
# shrincs::Verify: indicator dispatch, stateful parsing and H_msg_sf (bitcoin-dev shrincs.cpp)

Verify rejects a key that is not 48 bytes, a context over 255 bytes and an empty signature, then dispatches on byte 0:
255 is stateless, anything else is the stateful leaf height. The stateful branch checks one exact length, reads a 1 to
8 byte leaf index, bounds it, and computes H_msg_sf inline.

Order of work:

- Split the key into pk_seed, sl_root and sf_root and build the seeded hasher (`COD-net-node-shrincs-hasher`).
- Indicator 255: pass bytes 1 onward to `slh_dsa_verify` (`COD-net-node-shrincs-slh-dsa`), which checks the length.
- Any other indicator h: the depth is 255 - h, from 1 to 255. The length must lie in 548-4619 and then equal 1 + 16 +
  index bytes + 2 + 512 + 16 * depth, where the index takes the depth capped at 64, rounded up to whole bytes.
- Read the index big-endian. For depths under 64 it must be below 2^depth; from 64 upward every 64-bit value is
  accepted.
- H_msg_sf: an inner SHA-256 over R, pk_seed, sf_root, the 9-byte leaf position (height, then index), the context
  prefix, sl_root and the message; then an outer SHA-256 over R, pk_seed, the inner digest and the leaf position
  again.
- Recover the FXMSS root (`COD-net-node-shrincs-stateful`) and compare it with sf_root.

Differences from the spec text, none of which changes a result: the exact-length check comes before the index is read
(the spec reads first and checks the FXMSS part's length after); the spec's branch for an indicator above 255 cannot
exist for a byte; and the spec's message cap of 2^61 - 384 bytes is not tested. Rejecting an over-long context is the
R1 rule; at `f6ec72b` the context length was a typed precondition, as `COV-LSE-000213` records.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): key split, dispatch, length formula, index bound and both hash inputs match. Across the 22
verification-related algorithm blocks, R1 differs from `f6ec72b` only in helper names, added entry assertions, length
annotations and the explicit context rejection. Every `assert` in the file guards a size that this function or
`slh_dsa_verify` has already fixed, so none is reachable from signature, key, context or message bytes.

Location: `src/crypto/shrincs.cpp` lines 335-381 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
