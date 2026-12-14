---
id: "PIN-R1-impl-chialisp"
type: "baseline-pin"
title: "chialisp-shrincs (CLVM verifier, family A)"
summary: "A verify-only port for the Chialisp virtual machine, targeting BIP window a5891ec5."
key: "impl-chialisp"
baseline: "R1"
role: "Tier-3, verify only (CLVM)"
repo: "bramcohen/chialisp-shrincs"
commit: "285fd6f38ae30e5a55eb55da69b470e6db193ba8"
object_format: "sha1"
paths: {}
license: "Apache-2.0"
family: "A"
tier: "Tier-3"
bip_window: "a5891ec5"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-11"
changed_since_previous: "From `PIN-R0-impl-chialisp`. Unchanged: same commit as R0, which was still the default-branch head at the audit (2026-12-11)."
unverified: ["paths", "constant_time_claim"]
---

# PIN-R1-impl-chialisp: chialisp-shrincs (CLVM verifier, family A)

Verify-only family-A code for CLVM. Supports only empty `ctx` per the coverage matrix in docs/02 §6.5.

## Pin

- Repository: `bramcohen/chialisp-shrincs`
- Commit: `285fd6f38ae30e5a55eb55da69b470e6db193ba8` (SHA-1 object format, 40 hex digits)
- Role in this review: Tier-3, verify only (CLVM)
- Family: A; tier Tier-3
- BIP window (spec commit it targets): a5891ec5
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

No individual paths are pinned; the whole tree at the commit is the reference.

## Permalinks

- Repository at the pinned commit: https://github.com/bramcohen/chialisp-shrincs/tree/285fd6f38ae30e5a55eb55da69b470e6db193ba8

## License

Upstream license as stated: `Apache-2.0`. Apache-2.0.

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template D, docs/02 §3.3)

> `bramcohen/chialisp-shrincs` at `285fd6f38ae30e5a55eb55da69b470e6db193ba8`, Apache License 2.0. NOTICE: see the repository's NOTICE file (if any) at https://github.com/bramcohen/chialisp-shrincs/tree/285fd6f38ae30e5a55eb55da69b470e6db193ba8. No files from it are included in this repository.

## Changed since R0

Unchanged: same commit as R0, which was still the default-branch head at the audit (2026-12-11). Source: operator audit of R0, `facts.json` and verified file copies (fetched 2026-12-11T00:02:07Z; blob ids recomputed at the cut).

Fields marked unverified: `paths`, `constant_time_claim`. They need checking against upstream before any finding relies on them.
