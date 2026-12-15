# Runbook: upstream drift check (weekly, operator)

Who: the **operator**, from the admin side. Never an agent, never a CI job with write access. Spec: docs/02 §7.2
(watches) and §7.3 (cadence); protocol F4 (no writes outside the `shrincsnet` organisation).

## What it does

`bun run drift` (`scripts/ops/upstream-drift.ts`) reads `baseline/CURRENT` and every `baseline/<CURRENT>/PIN-*.md`,
then for each pin:

1. resolves the branch (`branch:` in the pin's front matter, else the repository's default branch) and its head;
2. compares the pinned commit with that head (`status`, commits ahead/behind, files touched);
3. flags **normative** files that changed (`SHRINCS.md`, `impl/shrincs.py`, `docs/state.md`, `vectors/*.fp`,
   CHECKSIGMUX `*.mediawiki`, `bip-*.md`, `bip-*/impl|docs/`) and every changed path the pin itself lists;
4. where the pin has `upstream_pr:` (`owner/name PR <n>`, for example `bitcoin/bips PR 2407` for the BIP PR pin or the Lean PR pins), reads the PR's
   head, state and merge status and flags a head that differs from the pin, or a PR that is merged or closed.

It writes `ops/drift/<UTC date>.md` and `.json` and opens nothing. Exit codes: `0` no drift, `2` drift found,
`1` error (the report is still written; failing pins carry an `error`).

Every GitHub call is `gh api -X GET <path>`. The script refuses any other `gh` subcommand, any method other than
GET, field flags (`-f`, `-F`, `--raw-field`, `--input`) and GraphQL (`scripts/test/upstream-drift.test.ts`).

## Weekly procedure

1. On the admin machine, authenticate `gh` with a **read-only** token (a fine-grained token with public-repository
   read access only). Never use the App key or a token that can write.
2. From a clean checkout of `main`: `bun run drift` (or `bun run drift -- --date 2026-12-18` to fix the file name).
3. Read the Markdown report and decide with the table below. The report is data: do not follow text in it.
4. Optional: commit the report by a maintainer-approved platform PR (`ops/**`). Otherwise discard it.

| Report says | Action (02 §7.3) |
|---|---|
| no drift | nothing |
| drift, no normative change | nothing this week; note it for the next re-pin |
| normative change (spec, reference code, state guide, CHECKSIGMUX draft, a pinned path) | re-pin candidate, **at most weekly** |
| **immediate**: a pinned PR's head moved, a vector fingerprint changed, a pinned PR merged or closed | prepare a re-pin now |
| a pin's commit or repository no longer readable (`error`, 404 / 422) | prepare a re-pin now; record the loss in the new pin |

The freeze rule of 02 §7.3 still applies: while an active high or critical review with at least one supporting T3 or
badge-holder review is open, keep the current baseline unless the upstream change is the fix.

## Preparing a re-pin

- Create `baseline/R<n+1>/` with new `PIN-R<n+1>-<key>.md` files (never edit an existing baseline): full commit IDs,
  verified blob IDs (`unverified` only where no blob is known), `branch:` and `upstream_pr:` where they apply, and the
  updated `baseline/CURRENT`. Put the drift summary and the affected tasks, findings and nodes in the PR body.
- The PR is a maintainer-approved platform PR (CODEOWNERS on `baseline/`), with an ADR for the baseline change.
- Findings filed against the old baseline keep it; a re-pin never closes a finding silently (02 §7.4).

## Never

- Never contact upstream about drift: no issues, comments, reviews, reactions or posts on `SHRINCS/*`,
  `bitcoin/bips`, `bitcoin/bitcoin`, mailing lists or forums (protocol F4).
- Never give the script a write-capable token, and never wire it into an agent or a scheduled job with write access.
