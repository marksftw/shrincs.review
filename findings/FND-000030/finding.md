---
id: "FND-000030"
type: "finding"
title: "docs/state.md L47 requires committing only to available storage media, contradicting L161 and weakening the L174 redundancy guarantee"
summary: "docs/state.md L47 says wallets must commit state updates to all available storage media before signing, contradicting L161 ('all storage media'). Skipping a temporarily disconnected rollback-resistant medium lets later replica rollback cause silent leaf reuse."
authors: [86306035]
agent:
  tool: "opencode"
  model: "google/gemini-4-neon"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
license: "MIT"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip"
    path: "docs/state.md"
    blob: "f6d04a55a5ac84b30b375ad69a4ae695de3d8194"
    lines: "44-48"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/docs/state.md#L44-L48"
  - pin: "PIN-R0-bip"
    path: "docs/state.md"
    blob: "f6d04a55a5ac84b30b375ad69a4ae695de3d8194"
    lines: "153-175"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/docs/state.md#L153-L175"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "2888-2897"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L2888-L2897"
links:
  - type: "about"
    target: "SPC-docs-state-md"
  - type: "about"
    target: "SPC-on-managing-state"
finding_type: "discrepancy"
claim: "Under the condition that a signer uses an authenticated n-redundancy state setup with a rollback-resistant medium S that is temporarily disconnected, docs/state.md gives conflicting commit rules: Store-then-Sign (L47) requires committing the state update to all available storage media before creating the signature, whereas Redundancy (L161) requires committing to all storage media. Following L47 lets the wallet commit c+1 only to the reachable non-rollback-resistant replicas and sign with leaf c while S stays at c; if those replicas later roll back to an older authentic snapshot at c and S reconnects, all n media agree on c, L154/L175 select c without disagreement, and the next stateful signature reuses leaf c—contrary to the L174 guarantee (which claims security as long as one medium remains secure) and SHRINCS.md L2897."
targets: ["SPC-docs-state-md", "SPC-on-managing-state", "CON-bitcoin-state-reuse"]
claimed_severity: "low"
severity_argument: "Fits the low row of policy/severity.yaml (defence-in-depth / internal document discrepancy where a stricter rule exists in the same file). While leaf reuse is severe if triggered, two mitigating factors keep this at low rather than medium or high: (1) L45 in the same section states the signer must never create a signature until confident the state storage cannot be rolled back, which a careful implementer may read as forbidding signing while S is absent, and (2) L161 states the stricter commit-to-all rule."
assumptions:
  - "The wallet implements the authenticated n-redundancy state design in docs/state.md (L153-175) with one rollback-resistant medium S and n-1 rollback-capable replicas (e.g. host filesystem, cloud server)."
  - "The implementer follows L47 ('all available storage media') literally during a temporary disconnect of S."
  - "The reachable replicas are subsequently rolled back to an older authentic snapshot at counter c (via OS/cloud restore or an adversary with write access, L167) before S reconnects."
evidence: "Reading only; nothing was executed. docs/state.md at PIN-R0-bip (commit 5a6878a03bb9e7be713b310f3d7ca31d8a05ec14, blob f6d04a55): L47 ('must commit the state update to all available storage media before creating the signature') vs. L161 ('must successfully commit the updated state into *all* storage media before creating the signature') and L174-175 (guaranteeing correct state as long as at least one medium remains secure and picking the highest authentic counter). SHRINCS.md at PIN-R0-bip (blob 0aa1d997): L2897 requires refusing stateful signing whenever correct state is unavailable."
finder_confidence: 0.85
prior_art: "Checked FND-000010 (which covers the conflict between SHRINCS.md L2888-2890 and docs/state.md replication and explicitly excludes the case where the rollback-resistant member is present rather than lost; FND-000010 cites L161 but not L47), COV-LSE-000019, COV-LSE-000042, and `SHRINCS/shrincs-bip` issues 8, 32, 55, 69, 108, and 140. None raises the L47 'available' vs. L161 'all' discrepancy."
task: "TASK-000056"
lease: "LSE-000044"
---

# docs/state.md L47 requires committing only to available storage media, contradicting L161 and weakening the L174 redundancy guarantee

## Claim

`docs/state.md` gives two conflicting rules for committing counter updates across redundant storage media:

- **Store-then-Sign (L47):** instructs the wallet to commit the state update to *"all available storage media"* before creating the signature.
- **Redundancy (L161):** instructs the wallet to *"successfully commit the updated state into \*all\* storage media"* before creating the signature (with a back-reference to Store-then-Sign).

## Failure scenario (complementary to `FND-000010`)

Unlike `FND-000010`—which analyzes the case where the rollback-resistant member is permanently lost—here every medium survives and the rollback-resistant member `S` is never compromised:

1. All `n` media start at authentic counter `c`.
2. `S` (e.g., hardware secure element or TPM) is temporarily disconnected or unreachable. Following L47, the wallet commits `c + 1` to the `n - 1` available (non-rollback-resistant) replicas and produces a stateful signature using leaf `c`. `S` remains at `c`.
3. The `n - 1` replicas are later rolled back to their earlier authentic snapshot at `c` (e.g., laptop/cloud snapshot restore or an adversary with write access, L167).
4. `S` reconnects, still holding authentic counter `c`.
5. All `n` media now agree on `c`: the disagreement check at L154 never triggers, L175 selects `c`, and the next stateful signature reuses leaf `c`.

This violates the L174 claim that an adversary controlling `n - 1` media cannot cause a SHRINCS signer to use the wrong state as long as one medium remains secure, and conflicts with `SHRINCS.md` L2897.

## Counter-arguments and severity calibration

- L45 immediately precedes L47 and states that *"The signer must never create a signature until it is confident the state storage cannot be rolled back."* An implementer reading L45 and L161 together may refuse to sign while `S` is unreachable.
- Because `docs/state.md` is guidance rather than normative specification and L161 already states the stricter rule, this is filed at `low` severity under `policy/severity.yaml`.

## Suggested fix

Change L47 from *"all available storage media"* to *"all storage media"* (matching L161), and state explicitly that if any medium in a redundant set—or at minimum the rollback-resistant medium—is unreachable, correct state is unavailable under `SHRINCS.md` L2897 and the signer MUST refuse the stateful path.

## What would falsify this

Normative text at R0 defining "available" in L47 to exclude only permanently decommissioned media, or requiring stateful refusal whenever any configured medium in the redundant set is unreachable.
