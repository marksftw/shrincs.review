---
id: "PIN-R0-csm"
type: "baseline-pin"
title: "CHECKSIGMUX tapscript integration draft (leaf version 0xc2)"
summary: "The Bitcoin integration draft that adds a tapscript leaf version dispatching on a scheme flag byte. In launch review scope."
key: "csm"
baseline: "R0"
role: "Bitcoin integration draft"
repo: "pqc-workgroup/CHECKSIGMUX"
commit: "81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6"
object_format: "sha256"
paths:
  "leaf-version-0xc2.mediawiki": "unverified"
  "schnorr-bip340.mediawiki": "unverified"
license: "BSD-3-Clause"
family: "-"
bip_window: "n/a"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-10"
unverified: ["paths.leaf-version-0xc2.mediawiki", "paths.schnorr-bip340.mediawiki"]
---

# PIN-R0-csm: CHECKSIGMUX tapscript integration draft (leaf version 0xc2)

The CHECKSIGMUX draft defines tapscript leaf version `0xc2`, which dispatches signature checks on a scheme flag byte. No SHRINCS flag is assigned yet. This repository uses the SHA-256 git object format, so its commit ID has 64 hex digits (REQ-1104).

## Pin

- Repository: `pqc-workgroup/CHECKSIGMUX`
- Commit: `81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6` (SHA-256 object format, 64 hex digits)
- Role in this review: Bitcoin integration draft
- Family: not an implementation family
- BIP window: n/a
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

| Path | Blob or SHA-256 |
|---|---|
| `leaf-version-0xc2.mediawiki` | unverified (docs/02 gives no hash) |
| `schnorr-bip340.mediawiki` | unverified (docs/02 gives no hash) |

## Permalinks

- Repository at the pinned commit: https://github.com/pqc-workgroup/CHECKSIGMUX/tree/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6
- `leaf-version-0xc2.mediawiki`: https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki
- `schnorr-bip340.mediawiki`: https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/schnorr-bip340.mediawiki

## License

Upstream license as stated: `BSD-3-Clause`. In-document BSD-3-Clause; the repository has no LICENSE file. Do not imply endorsement by the authors (clause 3).

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template A, docs/02 §3.3)

> Quoted from `pqc-workgroup/CHECKSIGMUX` at commit `81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6`, `leaf-version-0xc2.mediawiki` lines `<a–b>`, https://github.com/pqc-workgroup/CHECKSIGMUX/blob/81bcdb2182341e15ad38089888eac635d4da228413d8a03e904558b90e5d54b6/leaf-version-0xc2.mediawiki. Licensed as stated in that document: `BSD-3-Clause`. Not copied into this repository.

Fields marked unverified: `paths.leaf-version-0xc2.mediawiki`, `paths.schnorr-bip340.mediawiki`. They need checking against upstream before any finding relies on them.
