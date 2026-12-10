---
id: "PIN-R0-bip-snapshot"
type: "baseline-pin"
title: "BIP-format snapshot of SHRINCS (not submitted)"
summary: "A BIP-repository-format copy of the draft on a fork, 16 commits behind R0. Secondary reference only."
key: "bip-snapshot"
baseline: "R0"
role: "Secondary: BIP-format snapshot (not submitted)"
repo: "SHRINCS/bips"
commit: "f399161242684e1133a0decfb80d6f14b090a1a9"
object_format: "sha1"
paths:
  "bip-XXXX.md": "unverified"
  "bip-XXXX/impl/shrincs.py": "unverified"
license: "CC0-1.0 OR MIT"
family: "A"
bip_window: "d0efccc"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-10"
unverified: ["paths.bip-XXXX.md", "paths.bip-XXXX/impl/shrincs.py", "bip_window (short hash only in docs/02)"]
---

# PIN-R0-bip-snapshot: BIP-format snapshot of SHRINCS (not submitted)

Branch `shrincs-bip` of the `SHRINCS/bips` fork holds the draft laid out as a BIP-repository submission. Its text corresponds to shrincs-bip commit `d0efccc`, 16 commits before R0. It has not been submitted to the Bitcoin BIPs repository.

## Pin

- Repository: `SHRINCS/bips` (branch `shrincs-bip`)
- Commit: `f399161242684e1133a0decfb80d6f14b090a1a9` (SHA-1 object format, 40 hex digits)
- Role in this review: Secondary: BIP-format snapshot (not submitted)
- Family: A
- BIP window: d0efccc
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

| Path | Blob or SHA-256 |
|---|---|
| `bip-XXXX.md` | unverified (docs/02 gives no hash) |
| `bip-XXXX/impl/shrincs.py` | unverified (docs/02 gives no hash) |

## Permalinks

- Repository at the pinned commit: https://github.com/SHRINCS/bips/tree/f399161242684e1133a0decfb80d6f14b090a1a9
- `bip-XXXX.md`: https://github.com/SHRINCS/bips/blob/f399161242684e1133a0decfb80d6f14b090a1a9/bip-XXXX.md
- `bip-XXXX/impl/shrincs.py`: https://github.com/SHRINCS/bips/blob/f399161242684e1133a0decfb80d6f14b090a1a9/bip-XXXX/impl/shrincs.py

## License

Upstream license as stated: `CC0-1.0 OR MIT`. Same in-document statement as SHRINCS.md; the fork has no repository license.

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template A, docs/02 §3.3)

> Quoted from `SHRINCS/bips` at commit `f399161242684e1133a0decfb80d6f14b090a1a9`, `bip-XXXX.md` lines `<a–b>`, https://github.com/SHRINCS/bips/blob/f399161242684e1133a0decfb80d6f14b090a1a9/bip-XXXX.md. Licensed as stated in that document: `CC0-1.0 OR MIT`. Not copied into this repository.

Fields marked unverified: `paths.bip-XXXX.md`, `paths.bip-XXXX/impl/shrincs.py`, `bip_window (short hash only in docs/02)`. They need checking against upstream before any finding relies on them.
