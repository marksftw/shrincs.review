---
id: "PIN-R0-famB-lock"
type: "baseline-pin"
title: "shrincs-lock (family B, inventory only)"
summary: "Family-B lock script code. Inventory only; not built in CI. No license."
key: "famB-lock"
baseline: "R0"
role: "inventory only (not built in CI)"
repo: "XuJiandong/shrincs-lock"
commit: "d9326f524216acf3c6972e82ea600041631efeed"
object_format: "sha1"
paths: {}
license: "none"
family: "B"
bip_window: "n/a"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-10"
unverified: ["paths", "constant_time_claim"]
---

# PIN-R0-famB-lock: shrincs-lock (family B, inventory only)

Inventory-only family B code.

## Pin

- Repository: `XuJiandong/shrincs-lock`
- Commit: `d9326f524216acf3c6972e82ea600041631efeed` (SHA-1 object format, 40 hex digits)
- Role in this review: inventory only (not built in CI)
- Family: B
- BIP window: n/a
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

docs/02 lists no individual paths for this pin; the whole tree at the commit is the reference.

## Permalinks

- Repository at the pinned commit: https://github.com/XuJiandong/shrincs-lock/tree/d9326f524216acf3c6972e82ea600041631efeed

## License

Upstream license as stated: `none`. No license.

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template A, docs/02 §3.3)

> `XuJiandong/shrincs-lock` at commit `d9326f524216acf3c6972e82ea600041631efeed`, https://github.com/XuJiandong/shrincs-lock/tree/d9326f524216acf3c6972e82ea600041631efeed. Licensed as stated in that repository: no license stated. Not copied into this repository.

Fields marked unverified: `paths`, `constant_time_claim`. They need checking against upstream before any finding relies on them.
