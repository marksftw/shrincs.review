---
id: "PIN-R0-impl-flockroot"
type: "baseline-pin"
title: "flockroot (family A, BIP window unpinned)"
summary: "An implementation believed to follow family A, with no declared BIP window. Two copyright holders."
key: "impl-flockroot"
baseline: "R0"
role: "Tier-2"
repo: "starius/flockroot"
commit: "246f2559e7447f2471f5b0cddfb625232b7ce00d"
object_format: "sha1"
paths: {}
license: "MIT AND (MIT OR Apache-2.0)"
family: "A"
tier: "Tier-2"
bip_window: "unpinned"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-10"
unverified: ["paths", "constant_time_claim", "family", "bip_window"]
---

# PIN-R0-impl-flockroot: flockroot (family A, BIP window unpinned)

Family membership is docs/02's inference, and the BIP window is not pinned. Its author also contributes to shrincs-bip (docs/02 §2.3, X6).

## Pin

- Repository: `starius/flockroot`
- Commit: `246f2559e7447f2471f5b0cddfb625232b7ce00d` (SHA-1 object format, 40 hex digits)
- Role in this review: Tier-2
- Family: A; tier Tier-2
- BIP window: unpinned
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

docs/02 lists no individual paths for this pin; the whole tree at the commit is the reference.

## Permalinks

- Repository at the pinned commit: https://github.com/starius/flockroot/tree/246f2559e7447f2471f5b0cddfb625232b7ce00d

## License

Upstream license as stated: `MIT AND (MIT OR Apache-2.0)`. Three license files: LICENSE is MIT, Copyright (c) 2026 Boris Nagaev; LICENSE-MIT is MIT, Copyright (c) 2026 Succinct Labs, Benedikt Bunz and William Wang; LICENSE-APACHE is Apache-2.0 (docs/02 X6).

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template C, docs/02 §3.3)

> `starius/flockroot` at `246f2559e7447f2471f5b0cddfb625232b7ce00d`, MIT, Copyright (c) 2026 Boris Nagaev; and MIT, Copyright (c) 2026 Succinct Labs, Benedikt Bunz and William Wang (also offered under Apache-2.0).

Fields marked unverified: `paths`, `constant_time_claim`, `family`, `bip_window`. They need checking against upstream before any finding relies on them.
