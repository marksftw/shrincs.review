# Baseline R1

Cut 2026-12-11 by owner decision (ADR 0021) from the operator's source audit of R0. `baseline/CURRENT` names R1.
R0 stays in `baseline/R0/`, unchanged and readable; baselines are immutable (docs/02 §7.1). Everything here is
link-and-pin: no upstream file is copied into this repository.

Every commit and every path blob in R1 was taken from the audit's `facts.json`. For the 23 verified file copies the
git blob id was recomputed at the cut (`sha1("blob <len>\0" + bytes)`, SHA-256 for CHECKSIGMUX) and matched.

## What changed from R0

| Change | Pins |
|---|---|
| Canonical spec moved 50 commits, `5a6878a` → `4a01ad5` (the content of BIP PR 2407, `Version: 0.2.0`) | `PIN-R1-bip`, `PIN-R1-bip-impl`, `PIN-R1-bip-vectors` |
| BIP PR 2407 head pinned; `impl/shrincs.py` and `docs/state.md` byte-identical to the canonical pin, `bip-XXXX.md` its BIP render | `PIN-R1-bip-pr` (new) |
| "Not submitted" BIP snapshot retired: superseded by the PR 2407 pin | `PIN-R0-bip-snapshot` (no R1 successor of that key) |
| New **as-deployed lane**: the code SHRINCSNET runs | `PIN-R1-net-node`, `PIN-R1-net-wallet`, `PIN-R1-net-miniscript`, `PIN-R1-net-explorer` (new) |
| `unverified` blobs filled in from the audit | `PIN-R1-csm`, `PIN-R1-libshrincs` |
| CHECKSIGMUX role clarified against the deployed 0xc2 leaf (question left open) | `PIN-R1-csm` |
| Related-work pins moved to their new heads | `PIN-R1-rel-ff` (+2), `PIN-R1-rel-golf` (+8) |
| Lean pins recorded as "on open upstream PR, unmerged" | `PIN-R1-sa-lean-1` (`SHRINCS/Security-Analysis` PR 1), `PIN-R1-sa-lean-2` (PR 2) |
| Licence: SHRINCS.md's Copyright section no longer names the reference code; `impl/shrincs.py` has no header | `PIN-R1-bip-impl` (`none stated`, unlicensed quotation limits) |
| Everything else carried at the same commit | 21 pins |

Each pin's `changed_since_previous` says what changed against its R0 predecessor.

## Spec-version map

Four commits of `SHRINCS/shrincs-bip` are in use across the stack. Each is an ancestor of the next
(machine-readable: [`spec-versions.json`](spec-versions.json); the site's baseline page renders it):

```
ab78e53 ──39──▶ f6ec72b ──27──▶ 5a6878a ──50──▶ 4a01ad5
wallet crate     node, Tier-1     R0               R1 = BIP PR 2407
```

| Spec commit | Date | Commits behind R1 | Implemented or pinned by | `signatures_valid.csv` fingerprint |
|---|---|---|---|---|
| `ab78e53e09736576adc53a76a0e6aa0efbc8b6b7` | 2026-11-30 | 116 | `PIN-R1-net-wallet` (bdk-dev `crates/shrincs`) | `25e48a0e…` |
| `f6ec72bce4835a4b881a759c464c34c1aeb6d7a8` | 2026-12-07 | 77 | `PIN-R1-net-node` (bitcoin-dev), `PIN-R1-impl-appliedpqc`, `PIN-R1-impl-yuvadm` | `d63891b6…` |
| `5a6878a03bb9e7be713b310f3d7ca31d8a05ec14` | 2026-12-10 | 50 | R0 (`PIN-R0-bip`, `-bip-impl`, `-bip-vectors`) | `d63891b6…` |
| `4a01ad55578d83931ffa4b29f6a8931691725a12` | 2026-12-10 | 0 | R1 (`PIN-R1-bip`, `-bip-impl`, `-bip-vectors`, `-bip-pr`) | `d63891b6…` |

The `keygen.csv` fingerprint (`bb95274a…`) is the same at all four. The `signatures_valid.csv` change is upstream
`d3222f3b` (2026-12-07, vectors for leaves deeper than 64 levels): the wallet crate predates it, and its own spec
caps BXMSS depth at 64. Other pins name older or short windows (`ad93be7`, `a5891ec5`, `4cd63a6`, `0329bb2`,
`86cfca6`, `unpinned`); where they sit in this chain is not in the inputs (LEAD-D).

## Coverage plan for R1

| Lane | Pins | Priority | What review covers at R1 |
|---|---|---|---|
| Spec | `bip`, `bip-impl`, `bip-vectors` | primary target | The 50-commit delta from R0 first: the new normative entry assertions, depth-zero trees, FXMSS index and leaf-count bounds, signature-length checks, message-length bounds, stateless contracts, custom-shape requirements, state-reuse safety. Then the rest of the text as in R0. Negative vectors (LEAD-E). |
| Spec (submitted) | `bip-pr` | secondary | Only differences between `bip-XXXX.md` and `SHRINCS.md` beyond rewritten links. |
| As deployed: node | `net-node` | **Tier-1 priority** | `src/crypto/shrincs.cpp` against the spec drift `f6ec72b..4a01ad5` (LEAD-A), `src/script/p2mr.cpp`, interpreter and policy changes, the 0xc2 rules against CHECKSIGMUX (LEAD-C), vectors and tests. Consensus-relevant divergence is high severity. |
| As deployed: wallet | `net-wallet` | Tier-1 | `crates/shrincs` as an independent implementation in the signing path at `ab78e53` (LEAD-B); state handling (`src/shrincs/state.rs`). |
| As deployed: descriptors | `net-miniscript` | Tier-2 | `mux.rs` flag bytes against the node's key types (LEAD-C); `mr.rs`. |
| As deployed: explorer | `net-explorer` | inventory only | Not reviewed. |
| Implementations | `impl-*`, `famB-*`, `famC-*`, `libshrincs` | as R0 | Which spec commit each targets (LEAD-D); `impl-yuvadm` is a young repository (created 2026-12-03). |
| Formal and analysis | `sa`, `sa-lean-1`, `sa-lean-2`, `libshrincs` | as R0 | Lean pins sit on open upstream PRs; re-pin if they merge or the branches go. |
| Related work | `rel-*` | graph only | No review. |

## What happens to R0 work

- **Findings, reviews and coverage notes filed against R0 keep `baseline: R0`** and their R0 pins. They are not
  invalidated and are never closed by the re-pin (docs/02 §7.4). Whether a finding still applies at R1 is a separate,
  explicit check (a `statement-check` or re-verification task), not an assumption.
- **R0 tasks** become `stale-baseline` (01 §4 task machine): holders are told `baseline-updated-finish-or-release`,
  and new leases need a triage PR that re-pins the task to R1 (new line ranges in `SHRINCS.md` at `4a01ad5`) or
  confirms it. Line numbers do not carry over: map them through the upstream diff `5a6878a..4a01ad5`.
- Graph nodes citing R0 pins stay valid for R0; curation re-pins them as their tasks come up.
