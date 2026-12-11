---
id: "CON-stateful-hbs"
type: "concept"
title: "Stateful hash-based signature"
summary: "A many-time signature built from one-time keys under one root, where the signer must never use a one-time key twice and so keeps state (a counter) between signatures. Standardised as XMSS and LMS (RFC 8391, RFC 8554, NIST SP 800-208); in SHRINCS it is the FXMSS path."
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
    target: "SPC-why-statefulness"
  - type: "explains"
    target: "SPC-statefulness-safety"
  - type: "explains"
    target: "SPC-on-managing-state"
  - type: "instance-of"
    target: "CON-digital-signature"
  - type: "depends-on"
    target: "CON-state-counter"
  - type: "explains"
    target: "SPC-fxmss"
sources:
  - url: "https://doi.org/10.6028/NIST.SP.800-208"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8391"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8554"
    accessed: "2026-12-10"
license: "MIT"
---

# Stateful hash-based signature

A stateful hash-based signature scheme arranges many one-time signature keys (usually WOTS,
`CON-wots`) as the leaves of a Merkle tree and publishes the root as the public key. Each signature
uses the next unused leaf and includes its authentication path to the root.

Security depends on never using a leaf twice: two signatures from one one-time key let an observer
forge. The signer therefore keeps **state**, a counter of how many leaves are used
(`CON-state-counter`), and must update it durably before releasing a signature. Backups, restores,
clones and concurrent signers are the classic ways the counter goes wrong.

**Standards.** XMSS and XMSS^MT (RFC 8391) and LMS/HSS (RFC 8554) are the standardised stateful
schemes; NIST SP 800-208 approves them with strict state-management requirements. Stateless schemes
such as SLH-DSA (`CON-slh-dsa`) avoid state by choosing leaves pseudorandomly from a huge set, at the
cost of larger signatures.

**In SHRINCS.** The stateful path is FXMSS (`CON-fxmss`) with WOTS+C leaves; SHRINCS adds a stateless
SLH-DSA path under the same key, which a signer must use whenever its state is uncertain.
