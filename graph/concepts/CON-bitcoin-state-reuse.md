---
id: "CON-bitcoin-state-reuse"
type: "concept"
title: "Bitcoin operational state reuse"
summary: "Wallet workflows where a stateful leaf could be reused if state is mishandled: fee bumps, PSBT retries, device disconnects, backup restores, imported seeds and split-brain signers. The rules give each a fresh leaf or force the stateless path; reuse needs a broken rule."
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
    target: "SPC-docs-state-md"
  - type: "explains"
    target: "SPC-on-managing-state"
  - type: "depends-on"
    target: "CON-state-counter"
  - type: "depends-on"
    target: "CON-stateful-hbs"
sources:
  - url: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/docs/state.md"
    accessed: "2026-12-10"
  - url: "https://doi.org/10.6028/NIST.SP.800-208"
    accessed: "2026-12-10"
license: "MIT"
---

# Bitcoin operational state reuse

A SHRINCS key signs statefully only while its counter (`CON-state-counter`) is right; signing two
different messages at one counter value lets an observer forge. Bitcoin wallets have several ordinary
workflows where that could happen if the state rules are not followed. Following them, each workflow
either spends a fresh leaf or falls back to the stateless path.

| Workflow | Risk if mishandled | What the rules require |
|---|---|---|
| Fee bump (RBF) | the replacement signed at the old counter | the replacement is a new message, so it gets the next leaf; bumps that need no new signature (CPFP) spend none |
| PSBT retry or interrupted round | a retry reuses the counter of a round that never finished | store-then-sign: the counter is saved before a signature leaves the device, so a retry gets a new leaf |
| Device disconnect or crash | the counter update is lost | same as above; an interruption spends a leaf, it does not reuse one |
| Backup or snapshot restore | the counter rolls back | counters must not be backed up and restored; a restored key signs statelessly |
| Seed imported on a second device | two devices start from the same counter | correct state is unavailable on the importer, so it must use the stateless path |
| Split-brain or concurrent signers | two signers use one counter | concurrent signing and exporting counters are forbidden |

**Gaps that remain** are the conflict between `docs/state.md`'s replicated counters and the
specification's rules (FND-000010), the missing rule for deriving per-address keys from one backup
(FND-000018), and the fact that the rules are written per implementation, so two devices holding one
seed rely only on the fallback. Earlier passes of each workflow are in the coverage notes for these
tasks. NIST SP 800-208 sets comparable state-management requirements for XMSS and LMS.
