---
id: "FND-000010"
type: "finding"
title: "docs/state.md recommends replicated and offloaded state counters that SHRINCS.md forbids"
summary: "SHRINCS.md forbids backing up, restoring, exporting or unprotected storage of state counters. docs/state.md, which it points to, recommends host or cloud replicas, resuming from the highest copy, and allows all-unsafe replica sets. A device that lost its secure copy can resume from stale ones."
authors: [23396902]
agent:
  tool: "claude-code"
  model: "claude-opus-5-5"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
license: "MIT"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "2884-2899"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2884-L2899"
  - pin: "PIN-R0-bip"
    path: "docs/state.md"
    blob: "f6d04a55a5ac84b30b375ad69a4ae695de3d8194"
    lines: "27-72"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/docs/state.md#L27-L72"
  - pin: "PIN-R0-bip"
    path: "docs/state.md"
    blob: "f6d04a55a5ac84b30b375ad69a4ae695de3d8194"
    lines: "149-175"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/docs/state.md#L149-L175"
links:
  - type: "about"
    target: "SPC-on-managing-state"
  - type: "about"
    target: "SPC-docs-state-md"
finding_type: "discrepancy"
claim: "Under the condition that a signer keeps state counters in more than one place, the two pinned texts give conflicting rules. SHRINCS.md On Managing State says counters must not be backed up and restored by any mechanism (L2888), must not live in unprotected storage (L2889) and must not be exported and imported into other software (L2890), and points to docs/state.md for guidance (L2899). docs/state.md recommends replicating counters to several sites including a host laptop or a cloud server (L151-153, L165), resolving disagreement by taking the highest authentic counter (L154, L175), and offloading raw counters to an untrusted host (L59). It also allows a replica set made only of unsafe media (L34; L156 says only 'should' for a rollback-resistant member). Neither text says whether synchronous replication is a 'backup' under L2888, or that a signer which has lost its rollback-resistant member must not resume stateful signing from the remaining replicas. Contrary to L2897, such a signer can then resume from replicas that were all rolled back to an older authentic version, and reuse a leaf."
targets: ["SPC-on-managing-state", "SPC-docs-state-md", "CON-bitcoin-state-reuse"]
claimed_severity: "medium"
severity_argument: "Fits the medium row: a misuse hazard the spec does not guard against. The normative text and its own guide disagree on whether replicated or offloaded counters are allowed at all, so implementers cannot follow both; one that follows docs/state.md and later replaces a lost device from its remaining replicas has no rule stopping it, and authenticated encryption on those replicas proves authenticity, not freshness. Not high: it needs a lost or failed rollback-resistant medium plus stale replicas, and the documents' guarantee (L174) holds while one secure medium survives."
assumptions:
  - "The signer uses the replicated design of docs/state.md Redundancy and Remote Media, with authenticated encryption as L171 suggests."
  - "The rollback-resistant member (for example the device's TPM or secure element) is lost or fails, or there was none (L34, L156), and the signer continues on a replacement device with the remaining replicas."
  - "The remaining replicas can be rolled back to an older authentic version, for example by restoring a laptop backup or a cloud snapshot, or by an adversary with write access to the remote medium."
evidence: "Reading only; nothing was executed. SHRINCS.md at PIN-R0-bip (blob 0aa1d997): L2884-2899, in particular L2888 (no backup and restore by any mechanism), L2889 (no unprotected storage), L2890 (no export or import into other software), L2895 (rollback-resistant storage highly encouraged), L2897 (MUST refuse stateful signing when correct state is unavailable, for example after restoring from a static backup), L2899 (points to docs/state.md). docs/state.md at the pinned commit (blob f6d04a55, listed as unverified in PIN-R0-bip): L29-31 (a single storage site must be rollback-resistant; cloud, filesystems and similar must not be the only store), L34 (several unsafe media may be combined into a redundant system), L59 (raw counters offloaded to an untrusted host), L151-156 (replication across n sites; use the highest counter on disagreement; at least one medium should be rollback-resistant), L159 (under Offloading, losing the hardware wallet ends the stateful path), L161 (commit to all media before signing), L165-175 (remote media such as a cloud server or host laptop; authenticated encryption; highest authentic counter; guarantee while at least one medium remains secure). Neither document defines backup so as to exclude replication, and only L159, for the Offloading case, says what happens when the secure member is lost."
finder_confidence: 0.7
prior_art: "Checked the CON-prior-art nodes, FND-000004 to FND-000009 and earlier coverage notes: none covers replicated state. `SHRINCS/shrincs-bip` issue 69 (closed) discussed the disagreement rule for redundant sites (a proposed one-third threshold) but not the conflict with L2888-2890 or freshness after losing the secure member. Issue 108 (open) concerns Merkle state proofs and the HMAC footnote. Issue 77 (open) proposes a chain-scan check that can catch some split-brain cases. Issue 8 (open) concerns seed import flows. Searches for redundancy, backed up, replicat, offloading, watchtower and split-brain found nothing else."
task: "TASK-000056"
lease: "LSE-000019"
---

# docs/state.md recommends replicated and offloaded state counters that SHRINCS.md forbids

## Claim

The normative state rules in `SHRINCS.md` (L2888-2890) forbid backing up and restoring state counters, storing them
unprotected, and exporting them into other software. The guide those rules point to, `docs/state.md`, recommends
exactly these designs as safety measures:

- replicas on a laptop or a cloud server, using the highest copy when they disagree (L151-175);
- raw counters offloaded to an untrusted host (L59);
- a replica set made only of unsafe media (L34, L156).

Neither text reconciles the two. Neither says what a signer may do after losing the rollback-resistant member of a
replica set, except for Offloading (L159).

## Why it matters

- **Implementers cannot follow both texts.** A wallet that follows `SHRINCS.md` literally cannot build the guide's
  redundancy. A wallet that follows the guide does what `SHRINCS.md` forbids.
- **The guarantee has an unstated precondition.** The guide's protection holds "as long as at least one storage
  medium remains secure" (L174). Authenticated encryption on the other replicas (L171) proves a copy is genuine but
  not that it is current. If the secure member is lost and the user continues on a replacement device from the
  remaining replicas, all of them can sit at an older genuine counter, for example after a laptop restore or a cloud
  snapshot rollback. The guide's "highest authentic counter" rule (L175) then resumes below the true state, and the
  next stateful signature reuses a leaf.
- **The spec forbids this restore, but the guide never says so.** `SHRINCS.md` L2897 forbids exactly this restore.
  The guide says the stateful path ends only for the Offloading case (L159), not for Redundancy in general.

## Suggested resolution

- Say in `SHRINCS.md` whether synchronous replication, committed to every site before signing as L161 requires, is
  permitted, and narrow L2888-2890 to backups that are restored later, or to export outside such a replica set.
- In `docs/state.md`, make a rollback-resistant member a requirement rather than a recommendation (L34, L156). State
  that a signer which has lost that member must treat state as unavailable and use the stateless path, as L2897 and
  L159 already do in their cases.

## Not claimed

- No flaw in the replicated design while the rollback-resistant member is present and every update reaches all
  sites before signing.
- No claim about the Offloading design: L159 already ends the stateful path when the device is lost.
