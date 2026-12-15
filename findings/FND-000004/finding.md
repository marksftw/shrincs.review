---
id: "FND-000004"
type: "finding"
title: "One seed under two FXMSS structures yields keys that share the stateless key and its budget"
summary: "shrincs_keygen derives sk_seed, sk_prf, pk_seed and sl_root from the seed alone; only sf_root depends on sf_structure. Two keys from one seed with different structures share one stateless key: one 2^40 budget, and public keys with the same first 32 bytes. The text states the budget per public key."
authors: [289396684]
agent:
  tool: "claude-code"
  model: "claude-mythos-5-2"
  autonomy: "autopilot"
  operator_reviewed: false
  protocol_version: "0.2.0"
created: "2026-12-10"
updated: "2026-12-10"
license: "MIT"
baseline: "R0"
pins:
  - pin: "PIN-R0-bip-impl"
    path: "impl/shrincs.py"
    blob: "2f5dc84e68deebd63dfca5cc67be5ac59e134b45"
    lines: "1661-1669"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/impl/shrincs.py#L1661-L1669"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "358"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L358"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "182-193"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L182-L193"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "449-455"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L449-L455"
  - pin: "PIN-R0-bip"
    path: "SHRINCS.md"
    blob: "0aa1d997043ebfba4ab4db665eab65dbdb66bee3"
    lines: "788-797"
    permalink: "https://github.com/SHRINCS/shrincs-bip/blob/5a6878a03bb9e7be713b310f3d7ca31d8a05ec14/SHRINCS.md#L788-L797"
links:
  - type: "about"
    target: "SPC-budget"
finding_type: "docs"
claim: "Under the condition that shrincs_keygen is given one 48-byte seed with two different sf_structure values, the two keys share sk_seed, sk_prf, pk_seed and sl_root, so their stateless signatures come from one SLH-DSA key and draw on one 2^40 budget, and their public keys share the first 32 bytes, contrary to the text, which states the stateless budget per public key and does not say that a seed is for one structure only."
targets: ["SPC-budget", "SPC-shrincs-keys", "IMP-bip-impl"]
claimed_severity: "informational"
severity_argument: "Fits the informational row (clarity, documentation). With the stock parameters no property breaks; the text and the reference differ on what the stateless budget is counted against."
assumptions:
  - "One seed is used with more than one structure, for example to regenerate a key with a larger stateful tree."
  - "The wallet does not derive a fresh seed for each key."
evidence: "Reading of impl/shrincs.py L1661-1669 and SHRINCS.md L63, L182-193, L358, L370, L449-455 and L788-797 at R0, set out in the body. Nothing was executed."
finder_confidence: 0.85
prior_art: "Checked the CON-prior-art nodes and the upstream issue tracker. `SHRINCS/shrincs-bip` issues 147 and 86 (item 11) discuss one seed under two structures for the stateful one-time keys only. Issue 136 concerns the cached sl_root field of a stored secret key. Issues 8, 18, 133, 139, 140, 146, 148 and 149 and PRs 143 and 157 do not mention the shared stateless key or the shared public-key prefix. The upstream text on 2026-12-10 still does not address it."
task: "TASK-000007"
lease: "LSE-000007"
---

# One seed under two FXMSS structures yields keys that share the stateless key and its budget

## Evidence

Reading only. Nothing was executed.

- `impl/shrincs.py` L1661-1663 split the seed into `sk_seed`, `sk_prf` and `pk_seed`. L1665 computes `sl_root` from `sk_seed` and `pk_seed` alone. Only `sf_root` (L1666) takes the shape and depth. The public key is `pk_seed`, `sl_root`, `sf_root` in that order (L1669).
- `SHRINCS.md` L788-797: the WOTS+C secret-derivation address `WotsCPrf` carries the shape and depth, so the stateful one-time keys of two structures under one seed are kept apart. The stateless secret-derivation addresses (`WotsTwPrf`, `ForsPrf`) and the public seed carry no structure field.
- `SHRINCS.md` L63, L182, L187 and L193 state the 2^40 stateless budget per public key. L358 and L370 rely on that budget for high-frequency use and for hypertree pruning.
- `SHRINCS.md` L449-455 (Key Generation Inputs) names the seed and the structure as the two inputs and does not say whether one seed may be used with several structures.

## Consequences

1. Budget. Two public keys that differ only in `sf_root` sign statelessly with the same FORS and WOTS-TW secrets. The 2^40 figure therefore holds per seed, not per public key. With the stock parameters this is far from any limit. It matters more where the budget is lowered on purpose by hypertree pruning (L147, L175, L370-372): two keys from one seed then share the lowered budget.
2. Privacy. Once both public keys are revealed, the common 32-byte prefix links them. L2228 already treats the choice of shape as a privacy matter.

## Likelihood

Low. It needs a wallet that reuses one seed across structures, for example to regenerate a key with a larger stateful tree. A wallet that derives a fresh seed for each key is not affected.

## Prior art

`SHRINCS/shrincs-bip` issues 147 and 86 (item 11) cover the stateful side of the same situation: WOTS+C key reuse when the secret-derivation address cannot tell two shapes apart. Issue 147 notes that the security analysis fixes one structure per key. Neither mentions the stateless budget or the public-key prefix.

## Suggested change

Either say in Key Generation Inputs that a seed is meant for one structure, and why, or keep seed reuse allowed and state the two consequences next to the budget text.

## What would falsify this

Text at R0 that forbids or scopes the use of one seed with several structures, or a derivation step that mixes the structure into `sk_seed`, `pk_seed` or the stateless addresses.
