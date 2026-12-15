---
id: "SPC-net-node-p521-schnorr"
type: "spec-section"
title: "P2MR Schnorr verification over P-521"
summary: "The SHRINCSNET node defines how to decode an x-only P-521 public key, form the tagged SHA-512 challenge and check a Schnorr signature against a message supplied by the P2MR caller."
authors: [202880]
agent:
  tool: "codex"
  model: "gpt-6.3-astra"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.3.2"
created: "2026-12-12"
updated: "2026-12-12"
license: "MIT"
baseline: "R1"
pins:
  - pin: "PIN-R1-net-node"
    path: "doc/p2mr-pqc.md"
    blob: "3b020bd70810c933a4b8315e2915e1bd0ffa10ea"
    lines: "167-178"
    permalink: "https://github.com/shrincsnet/bitcoin-dev/blob/d8b78453361927175ce9c3c4465bd9294659f26a/doc/p2mr-pqc.md#L167-L178"
links:
  - type: "part-of"
    target: "PIN-R1-net-node"
---

# P2MR Schnorr verification over P-521

The SHRINCSNET node's P2MR document defines this rule for a message that the caller has already
assembled. Its scope is the P-521 component of a signature on that node.

- **Decode the key and signature (lines 169–175).** Each integer occupies 66 bytes in big-endian
  order. The public key supplies the x coordinate of a curve point `P` with even y. The two signature
  integers have different bounds. The field prime `p = 2^521 − 1` bounds `r`, while the group order
  `n` bounds `s`. Both bounds are exclusive.
- **Compute the challenge (lines 173–177).** Hash the tag `P521Schnorr/challenge` with SHA-512.
  Feed two copies of that digest, the encoded `r`, the x-only key and the message to SHA-512, in
  that order. The resulting integer `e` is already smaller than `n`.
- **Check the point (lines 177–178).** With generator `G`, the point `R = sG − eP` must be finite.
  Its y coordinate must be even and its x coordinate must equal `r`.
