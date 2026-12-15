---
id: "PIN-R0-famB-simplicity"
type: "baseline-pin"
title: "shrincs-simplicity-verifier (family B)"
summary: "A Simplicity verifier for family B. Ships a prebuilt Mach-O binary that must never be run; build from pinned source only."
key: "famB-simplicity"
baseline: "R0"
role: "separate lane; contains a prebuilt Mach-O binary: never run"
repo: "BlockstreamResearch/shrincs-simplicity-verifier"
commit: "9d3791a2331928d6596abf922c5125ffec58aeeb"
object_format: "sha1"
paths: {}
license: "CC0-1.0"
family: "B"
bip_window: "n/a"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-10"
unverified: ["paths", "constant_time_claim"]
---

# PIN-R0-famB-simplicity: shrincs-simplicity-verifier (family B)

Family B verifier. The bundled prebuilt binary is never executed anywhere in this project.

## Pin

- Repository: `BlockstreamResearch/shrincs-simplicity-verifier`
- Commit: `9d3791a2331928d6596abf922c5125ffec58aeeb` (SHA-1 object format, 40 hex digits)
- Role in this review: separate lane; contains a prebuilt Mach-O binary: never run
- Family: B
- BIP window: n/a
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)
- **Never run** anything prebuilt from this repository.

## Paths

docs/02 lists no individual paths for this pin; the whole tree at the commit is the reference.

## Permalinks

- Repository at the pinned commit: https://github.com/BlockstreamResearch/shrincs-simplicity-verifier/tree/9d3791a2331928d6596abf922c5125ffec58aeeb

## License

Upstream license as stated: `CC0-1.0`. CC0-1.0.

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template C, docs/02 §3.3)

> `BlockstreamResearch/shrincs-simplicity-verifier` at `9d3791a2331928d6596abf922c5125ffec58aeeb`, CC0-1.0 (no conditions; credited as a courtesy).

Fields marked unverified: `paths`, `constant_time_claim`. They need checking against upstream before any finding relies on them.
