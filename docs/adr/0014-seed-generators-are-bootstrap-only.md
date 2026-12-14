# ADR 0014: Seed generators are bootstrap-only; live content is checked by invariants

Status: PROPOSED
Date: 2026-12-10 (session 4)

## Context
`scripts/test/seed.test.ts` required every committed graph node, R0 pin and seed task to be byte-identical to
the output of `scripts/seed/generate-*.ts`. After launch that test fails every `graph-curation` PR (PR #3,
`TASK-000071`, edits `SPC-tweakable-hash`), and would fail `triage` (edits `tasks/TASK-*.md`) and
`baseline-update` (edits `baseline/**`) PRs the same way. The protocol (Part 5/6, template `graph-curation`:
"Add or correct up to 10 cohesive knowledge-graph nodes") and `policy/paths.yaml` make those files editable by
leased tasks. The repository content, not the generator, is the source of truth after the seed (REQ-1215 only
requires the Day-1 pack to exist).

## Decision
- The generators are bootstrap tools. Their R0 output is frozen in `scripts/seed/SEED-R0.sha256`
  (240 files: 29 pins, 96 nodes, 115 tasks; equal to the files at `ckpt-14`).
- `seed.test.ts` checks that the generators still produce exactly that frozen seed (determinism and
  regression), and checks the **live** files only for invariants: file name = ID, links resolve, summaries
  ≤ 300 characters, pins and permalinks match, no clickable upstream issue/PR links, seed-pack shape.
  `bun run validate` (the checker) remains the full schema/link gate for every PR.
- Re-running a generator skips any file that differs from the frozen seed (`scripts/seed/guard.ts`) unless
  `--force` is given last on the command line, so a re-run cannot revert curated content.
- The manifest is never regenerated for curated edits. It changes only if the seed itself is deliberately
  re-cut (a new baseline seed would get its own manifest).

## Consequences
- Curation, triage and baseline-update PRs pass `unit` as long as the content is valid.
- A change to the generator that alters R0 output fails the test (intended).
- Curated nodes no longer have a generator "golden copy"; review of their content is the PR review, as the
  protocol intends.
