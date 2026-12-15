---
id: "PIN-R0-bip-vectors"
type: "baseline-pin"
title: "SHRINCS official test-vector generator and fingerprints"
summary: "The upstream vector generator script at R0, with SHA-256 fingerprints of the CSV files it produces. The CSVs are never committed here."
key: "bip-vectors"
baseline: "R0"
role: "Official test vectors (fingerprints only; the CSVs are generated)"
repo: "SHRINCS/shrincs-bip"
commit: "5a6878a03bb9e7be713b310f3d7ca31d8a05ec14"
object_format: "sha1"
paths:
  "gen_test_vectors.py": "d2165e58da1121b8b9bc289798a2d80f44f6bf39"
  "keygen.csv": "bb95274a3fdcca72c7743fe0f4336827e62bab92f8a048320edacfc0548f672a" # gitleaks:allow (public fingerprint)
  "signatures_valid.csv": "d63891b6bbc7076b8e7b2b7e8c8e6a8ed346d45f1b2f77c2d37f49a9e21c364a"
license: "none"
family: "A"
bip_window: "5a6878a03bb9e7be713b310f3d7ca31d8a05ec14"
adapter: null
constant_time_claim: false
date_pinned: "2026-12-10"
unverified: ["license"]
---

# PIN-R0-bip-vectors: SHRINCS official test-vector generator and fingerprints

`gen_test_vectors.py` is a git blob ID. `keygen.csv` and `signatures_valid.csv` are not files in the upstream tree: they are the generator's outputs, identified by the SHA-256 of their content. The trusted image build regenerates them and checks these fingerprints (docs/02 §6.1).

## Pin

- Repository: `SHRINCS/shrincs-bip` (branch `main`)
- Commit: `5a6878a03bb9e7be713b310f3d7ca31d8a05ec14` (SHA-1 object format, 40 hex digits)
- Role in this review: Official test vectors (fingerprints only; the CSVs are generated)
- Family: A
- BIP window: 5a6878a03bb9e7be713b310f3d7ca31d8a05ec14
- Constant-time claim: no (timing side-channel claims are out of scope while this is false, 01 §3.5)

## Paths

| Path | Blob or SHA-256 |
|---|---|
| `gen_test_vectors.py` | `d2165e58da1121b8b9bc289798a2d80f44f6bf39` |
| `keygen.csv` | `bb95274a3fdcca72c7743fe0f4336827e62bab92f8a048320edacfc0548f672a` |
| `signatures_valid.csv` | `d63891b6bbc7076b8e7b2b7e8c8e6a8ed346d45f1b2f77c2d37f49a9e21c364a` |

## Permalinks

- Repository at the pinned commit: https://github.com/SHRINCS/shrincs-bip/tree/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14
- `gen_test_vectors.py`: https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/gen_test_vectors.py

## License

Upstream license as stated: `none`. The generator script carries no license statement (docs/02 tags this inferred). Generated `V-up` rows are never committed (C17, REQ-334).

Nothing from this repository is copied into shrincs.review (link-and-pin, C17, REQ-1319).

## Attribution (Template A, docs/02 §3.3)

> `SHRINCS/shrincs-bip` at commit `5a6878a03bb9e7be713b310f3d7ca31d8a05ec14`, `gen_test_vectors.py`, https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/gen_test_vectors.py. Licensed as stated in that document: no license stated. Not copied into this repository.

Fields marked unverified: `license`. They need checking against upstream before any finding relies on them.
