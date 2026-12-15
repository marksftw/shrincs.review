---
id: "CON-state-counter"
type: "concept"
title: "Signer state counter"
summary: "The number of stateful signatures a key has issued, which selects the next one-time leaf. It must never decrease and must be saved durably before a signature is released; if it is lost, rolled back or shared, the signer must switch to the stateless path."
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
    target: "SPC-on-managing-state"
  - type: "explains"
    target: "SPC-leaf-select"
  - type: "explains"
    target: "SPC-docs-state-md"
  - type: "explains"
    target: "SPC-statefulness-safety"
  - type: "explains"
    target: "SPC-fxmss-shapes"
sources:
  - url: "https://doi.org/10.6028/NIST.SP.800-208"
    accessed: "2026-12-10"
  - url: "https://www.rfc-editor.org/rfc/rfc8391"
    accessed: "2026-12-10"
license: "MIT"
---

# Signer state counter

In a stateful hash-based scheme (`CON-stateful-hbs`) the state is a counter: how many stateful
signatures the key has issued. In SHRINCS the counter selects the next WOTS+C leaf of the FXMSS tree
(`shrincs_sf_leaf_select`): for UXMSS counter `c` maps to the leaf at depth `c + 1` (the last counter
to the bottom-left leaf), for BXMSS to leaf `c` at the bottom layer.

**Rules (SHRINCS.md, On Managing State).**

- The counter increases by one per stateful signature and never decreases.
- It is written to persistent storage before the signature is returned; when the last usable counter
  is reached, exhaustion is recorded first and later calls use the stateless path.
- It is never backed up and restored, kept in unprotected storage, exported to other software, or
  used by two signers at once.
- If the correct value is not available, the signer must not sign statefully at all; the stateless
  SLH-DSA path is always available.

**How it goes wrong.** Restoring a backup or a VM snapshot, cloning a device, importing a seed on a
second device, signing concurrently, or crashing between signing and saving can all bring a counter
value back into use. Two different messages signed at one counter value let an observer forge.
`docs/state.md` collects defences (robust storage, store-then-sign, offloading, redundancy, fresh
addresses); where it allows replicated counters it conflicts with the rules above (FND-000010).

The serialized secret key contains no counter, so the key alone never says how far it has been used.
NIST SP 800-208 imposes similar state-management requirements on XMSS and LMS.
