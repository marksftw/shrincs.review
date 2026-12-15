---
id: "PIN-R0-impl-bench"
type: "baseline-pin"
title: "shrincs-bench (verify-only benchmark port, family A)"
summary: "A verify-only benchmarking port by a BIP author, targeting an older BIP window. No license."
key: "impl-bench"
baseline: "R0"
role: "Tier-2, verify only"
repo: "jonasnick/shrincs-bench"
commit: "13dd66d11acad092b0bf2dae64c511eb5570bd67"
object_format: "sha1"
paths: {}
license: "none"
family: "A"
tier: "Tier-2"
bip_window: "ad93be7"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-10"
unverified: ["paths", "constant_time_claim"]
---

# PIN-R0-impl-bench: shrincs-bench (verify-only benchmark port, family A)

Verify-only family-A code targeting BIP commit `ad93be7`. Its author is a listed BIP author (docs/02 §2.3).

## Pin

- Repository: `jonasnick/shrincs-bench`
- Commit: `13dd66d11acad092b0bf2dae64c511eb5570bd67` (SHA-1 object format, 40 hex digits)
- Role in this review: Tier-2, verify only
- Family: A; tier Tier-2
- BIP window: ad93be7
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

docs/02 lists no individual paths for this pin; the whole tree at the commit is the reference.

## Permalinks

- Repository at the pinned commit: https://github.com/jonasnick/shrincs-bench/tree/13dd66d11acad092b0bf2dae64c511eb5570bd67

## License

Upstream license as stated: `none`. No license. Built and run only inside isolated no-network CI containers, never vendored (Q-B6). Quotations: 50/150 words.

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template A, docs/02 §3.3)

> `jonasnick/shrincs-bench` at commit `13dd66d11acad092b0bf2dae64c511eb5570bd67`, https://github.com/jonasnick/shrincs-bench/tree/13dd66d11acad092b0bf2dae64c511eb5570bd67. Licensed as stated in that repository: no license stated. Not copied into this repository.

Fields marked unverified: `paths`, `constant_time_claim`. They need checking against upstream before any finding relies on them.
