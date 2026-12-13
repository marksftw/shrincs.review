---
id: "COD-net-node-shrincs-slh-dsa"
type: "code-location"
title: "Stateless path: context prefix, H_msg_sl and slh_dsa_verify (bitcoin-dev shrincs.cpp)"
summary: "WriteContext writes the 0x00, length, context prefix. slh_dsa_verify rejects any length other than 5776, computes H_msg_sl inline over the prefix, sf_root and the message, takes a 17-byte FORS digest, a 36-bit tree index and a 9-bit leaf index from it, then checks FORS under the hypertree."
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
    lines: "255-293"
    symbol: "WriteContext; slh_dsa_verify"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/src/crypto/shrincs.cpp#L255-L293"
links:
  - type: "part-of"
    target: "IMP-net-node"
  - type: "implements"
    target: "SPC-slh-dsa"
  - type: "implements"
    target: "SPC-message-digests"
  - type: "implements"
    target: "SPC-contexts"
license: "MIT"
---
# Stateless path: context prefix, H_msg_sl and slh_dsa_verify (bitcoin-dev shrincs.cpp)

WriteContext writes the 0x00, length, context prefix. slh_dsa_verify rejects any length other than 5776, computes
H_msg_sl inline over the prefix, sf_root and the message, takes a 17-byte FORS digest, a 36-bit tree index and a 9-bit
leaf index from it, then checks FORS under the hypertree.

`WriteContext` is shared with the stateful branch of Verify. It writes the context length as one byte, which is safe
because Verify has already rejected contexts over 255 bytes.

`slh_dsa_verify` splits the signature into the 16-byte randomizer R, the 2240-byte FORS signature and the 3520-byte
hypertree signature. Two spec functions are inline:

- H_msg_sl: an inner SHA-256 over R, pk_seed, sl_root, the context prefix, sf_root and the message, then an outer
  SHA-256 over R, pk_seed, the inner digest and four zero bytes. pk_seed is not padded here.
- slh_dsa_digest_message: digest bytes 0-16 are the FORS digest, bytes 17-21 are read big-endian and masked to 36 bits
  for the tree index, and bytes 22-23 are masked to 9 bits for the leaf index.

One difference in shape from the spec: there shrincs_verify prepends sf_root to the message and slh_dsa_verify adds
the context prefix in front; here sf_root is its own parameter and is written between the prefix and the message. The
bytes hashed are the same.

Checked against `SHRINCS.md` at `f6ec72b` (the commit the header names, blob `f34f562f`) and at `PIN-R1-bip` (blob
`1fb1f2a8`): the hashed byte stream, the field offsets and masks, and the order of the two sub-verifications match
both. R1 adds only message-length annotations.

Location: `src/crypto/shrincs.cpp` lines 255-293 of `shrincsnet/bitcoin-dev` at `d8b78453` (`PIN-R1-net-node`, first
party; spec window `f6ec72b`). Blobs as listed in the pin record. Structural description in our own words; nothing is
copied from the source.
