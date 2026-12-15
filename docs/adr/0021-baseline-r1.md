# 0021 — Baseline R1: re-anchor on the current spec and the deployed code

Status: ACCEPTED (owner decision, 2026-12-11)
Date: 2026-12-11
Spec references: docs/02 §2.1–2.2 (R0, Q-R1: one pre-launch re-pin if upstream moves materially), §7.1 (baselines
are immutable, `baseline/CURRENT`), §7.2 (BIP PR opened → immediate re-pin proposal), §7.3 (cadence, what a re-pin PR
contains), §7.4 (citations, carry-forward, revision map); 01 REQ-1104, REQ-312, REQ-755, §11.6 (revision map), §4
(task `stale-baseline`); ADR 0014 (seed generators are bootstrap-only), ADR 0018 (no writes outside the organisation);
session-8 hand-off ("Recommendation to the owner: R1 baseline")

## Context
The operator audited every source R0 is anchored on (2026-12-10/11, read-only against GitHub; evidence in the
session-9 inputs: `AUDIT.md`, `facts.json`, `r0-pin-audit.json`, verified file copies). It found:

1. the canonical spec pin (`SHRINCS/shrincs-bip@5a6878a`) is 50 normative commits behind `main` (`4a01ad5`), which is
   the content submitted as `bitcoin/bips` PR 2407 (F1);
2. the code that runs on SHRINCSNET (node, descriptors, wallet, explorer) is not pinned at all (F2);
3. four spec versions are in use across the stack (F3);
4. the R0 `bip-snapshot` role ("not submitted") is now false (F4); the 0xc2 leaf means different things in
   CHECKSIGMUX and on SHRINCSNET (F5); several R0 `unverified` blobs can be filled in (F6); the Lean pins sit on open,
   unmerged upstream PRs (F7); two related-work repositories moved (F8).

The review's jump-off point must be as close to the code as possible. docs/02 §7.2 already makes a BIP PR an
immediate re-pin trigger.

## Decision
1. **Cut R1 now** as `baseline/R1/` and set `baseline/CURRENT` to `R1`. R0 is left untouched (immutable).
2. **Canonical spec** `SHRINCS/shrincs-bip@4a01ad55578d83931ffa4b29f6a8931691725a12`: `PIN-R1-bip` (`SHRINCS.md`,
   `docs/state.md`, `tools/*`, `README.md`), `PIN-R1-bip-impl` (`impl/shrincs.py`, `impl/meta/*.py`),
   `PIN-R1-bip-vectors` (`tools/gen_test_vectors.py`, `vectors/*.fp` blobs, CSV fingerprints). All blobs verified; no
   `unverified` path where the audit has the blob.
3. **BIP PR 2407 head** `SHRINCS/bips@7bfbd444…` (branch `shrincs-bip`): new key `bip-pr`, recording that its
   `impl/shrincs.py` and `docs/state.md` are byte-identical to the canonical pin and that `bip-XXXX.md` is the BIP
   render. Review cites `PIN-R1-bip`; `bip-pr` is the record of what was submitted.
4. **Retire `bip-snapshot`.** No R1 pin has that key; `PIN-R1-bip-pr` carries a `supersedes` link to
   `PIN-R0-bip-snapshot`.
5. **As-deployed lane** (new keys `net-*`, front matter `lane: as-deployed`): `net-node` (`shrincsnet/bitcoin-dev`,
   Tier-1 priority, implements spec `f6ec72b`), `net-wallet` (`shrincsnet/bdk-dev`, whose `crates/shrincs` is an
   independent SHRINCS implementation in the signing path, implements `ab78e53`), `net-miniscript`
   (`shrincsnet/rust-miniscript-dev`), `net-explorer` (`shrincsnet/mempool`, inventory only). The spec commit each
   implements is its `bip_window`, so the existing revision map shows it. Security-relevant changed files are pinned
   as paths with blobs. This lane is evidence of what one integration does, never normative.
6. **Carry the other R0 pins forward** at the same commits, except: blobs filled in (`csm`, `libshrincs`),
   `rel-ff` and `rel-golf` moved to their new heads, `sa-lean-1`/`-2` marked "on open upstream PR, unmerged" with
   `upstream_pr`. The `csm` pin states the 0xc2 facts and the open question without resolving it.
7. **Schema.** Pins may carry optional `lane` (`spec` | `as-deployed`), `branch`, `upstream_pr` (`owner/name PR <n>`, never `owner/name#n`, protocol F5; cited
   in code spans, never linked) and `upstream_state`. The operator's drift check reads `branch` and `upstream_pr`.
8. **Spec-version map** in `baseline/R1/README.md` and `baseline/R1/spec-versions.json`, rendered on `/baseline/`:
   `ab78e53 → (39) → f6ec72b → (27) → 5a6878a → (50) → 4a01ad5`.
9. **R0 work.** Findings, reviews and coverage notes keep `baseline: R0` and are not invalidated (02 §7.4). R0 tasks
   become `stale-baseline` until a triage PR re-pins or confirms them; this is the existing task machine, not a new
   rule.
10. **Licence reading.** At `4a01ad5` the Copyright section of `SHRINCS.md` covers "This document" only and no longer
    names the reference code; `impl/shrincs.py` has no header. `PIN-R1-bip-impl` records `license: none stated`, and
    the unlicensed quotation limits apply to it until the owner decides otherwise.

## Consequences
- The 02 §7.3 re-pin PR contents are met as far as the build box can: new pin set, `CURRENT`, drift summary
  (`baseline/R1/README.md`), affected records (all R0 tasks stale; findings unchanged). Not done here, because they
  need GitHub or the API: the carry-forward job over cited line ranges, the revision-matrix run, the REQ-312
  recompute notice in the feed, and creating the seed leads through the Task API. They are listed as operator steps
  in the session-9 hand-off.
- The approval rule is unchanged: `baseline/**` needs CODEOWNERS and maintainer approval (REQ-755).
- The frozen seed (`scripts/seed/SEED-R0.sha256`) still describes R0 only; R1 was cut from audit inputs, not from
  the seed generators (ADR 0014).
- Until the R0 tasks are re-pinned, the queue holds only tasks proposed against R1.
