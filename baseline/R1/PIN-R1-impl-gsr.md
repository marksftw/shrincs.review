---
id: "PIN-R1-impl-gsr"
type: "baseline-pin"
title: "shrincs-gsr (script verifier on a GSR node, family A)"
summary: "A script-level verifier running on a GSR regtest node, targeting BIP window 4cd63a6. No license."
key: "impl-gsr"
baseline: "R1"
role: "Tier-3, script verifier on a GSR node"
repo: "bitcoin-gsr/shrincs-gsr"
commit: "83ec6cc7f2028736796c44b8cb67019930792ebb"
object_format: "sha1"
paths: {}
license: "none"
family: "A"
tier: "Tier-3"
bip_window: "4cd63a6"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-11"
changed_since_previous: "From `PIN-R0-impl-gsr`. Unchanged: same commit as R0, which was still the default-branch head at the audit (2026-12-11)."
unverified: ["paths", "constant_time_claim"]
---

# PIN-R1-impl-gsr: shrincs-gsr (script verifier on a GSR node, family A)

Verify-only family-A code expressed as script for a GSR node.

## Pin

- Repository: `bitcoin-gsr/shrincs-gsr`
- Commit: `83ec6cc7f2028736796c44b8cb67019930792ebb` (SHA-1 object format, 40 hex digits)
- Role in this review: Tier-3, script verifier on a GSR node
- Family: A; tier Tier-3
- BIP window (spec commit it targets): 4cd63a6
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

No individual paths are pinned; the whole tree at the commit is the reference.

## Permalinks

- Repository at the pinned commit: https://github.com/bitcoin-gsr/shrincs-gsr/tree/83ec6cc7f2028736796c44b8cb67019930792ebb

## License

Upstream license as stated: `none`. No license. Run only in isolated no-network CI containers, never vendored (Q-B6).

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template A, docs/02 §3.3)

> `bitcoin-gsr/shrincs-gsr` at commit `83ec6cc7f2028736796c44b8cb67019930792ebb`, https://github.com/bitcoin-gsr/shrincs-gsr/tree/83ec6cc7f2028736796c44b8cb67019930792ebb. Licensed as stated in that repository: no license stated. Not copied into this repository.

## Changed since R0

Unchanged: same commit as R0, which was still the default-branch head at the audit (2026-12-11). Source: operator audit of R0, `facts.json` and verified file copies (fetched 2026-12-11T00:02:07Z; blob ids recomputed at the cut).

Fields marked unverified: `paths`, `constant_time_claim`. They need checking against upstream before any finding relies on them.
