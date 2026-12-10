# BUILD-LOG — durable memory for the session

Read this first after a restart, then PLAN.md, `git status`, `git worktree list`, `git tag -l 'ckpt-*'`.

## Rules recap (from kickoff)
- Integrate on `build/2026-12-10`; advance only when `scripts/checkpoint-verify.sh <commit>` passes in a fresh clone; tag `ckpt-N`.
- Commits: `git commit -s` + trailers `Agent: claude-code/claude-opus-5-5` and `Task: none`. Never rewrite the branch or tags. No `.github/workflows/` on the build branch (drafts on local branch `local/workflow-drafts`).
- Ambiguities → ADR in `docs/adr/NNNN-*.md`, `Status: PROPOSED`.
- Link-and-pin only for SHRINCS upstream material; mark unverifiable values `unverified`.

## Status

| Time (UTC) | Event |
|---|---|
| 08:55 | Session start. Spec read in full (01, 02, 03). |
| 09:03 | WP0 skeleton done: workspace, policy/*.yaml, checker contracts (model, loader, snapshot, derive signatures, envelope, render), check scripts. Suite green. ADRs 0001–0005. |
| 09:06 | **ckpt-1** = c5b6169 (skeleton, verified in fresh clone). |
| 09:10 | Launched 4 worktree agents: WP1 checker (ADRs 1001+), WP2 site (2001+), WP3 content/protocol (3001+), WP4 task API (4001+). Time boxes ~110–130 min. |

| 10:33 | WP3 content merged (115 tasks / 233 slots, 29 pins, 96 nodes, protocol v0.1.0 sha256 4a3228…8676; ADRs 3001–3005). |
| 10:34 | WP2 site merged (349 pages from real content, 112 e2e pass; ADRs 2001–2003). webhook-ingest lambda + ADR 0007 in. |
| 10:36 | **ckpt-2** = 59116e7 (fresh-clone verified). Waiting on WP1 checker, WP4 api. |
| 10:40 | WP1 checker merged (125 tests; full outcome rule, links, lints, PR checks, points; ADRs 1001–1005). ADR 0008 supermajority rounding. Exact derived-state e2e added. **ckpt-3** = c326117. |
| 10:39 | axe WCAG 2.2 AA e2e scan (16 pages, 0 serious/critical). hygiene `shrincs-gate` decision core in infra/lambdas/hygiene (tests). Waiting on WP4 api (time box ~11:20). |

## In progress
- WP4 api — agent in worktree (WP1–3 merged) (`git worktree list`). On restart: if a worktree branch has commits, merge it; if an agent died mid-way, re-launch with the same scope.

## Next
- Integrate WP1–WP4 (merge order: checker → content → api → site), fix cross-package breaks, add derived-state e2e assertions, checkpoint.
- Then WP5 (.github forms/CODEOWNERS/labels; workflow drafts on local branch only) and WP6 (infra/ skeleton, hygiene gate wrapper).

## Decisions (see docs/adr)
- 0001 repo slug is configuration (`config/project.json` + env).
- 0002 `node:sqlite` for API (Bun + Node/vitest).
- 0003 static site from repo + API snapshot.
- 0004 dependency majors per spec (TS 6, Astro 5, Tailwind 4).
- 0005 policy as YAML.

## Problems hit
- 09:12 Committed agent worktree dirs (`.claude/worktrees/*`) as gitlinks on the build branch and advanced it without a fresh-clone check. Fixed forward (f1ac164 removes them, `.claude/` ignored); f1ac164 then verified green in a fresh clone. No rewrite. **Process from now on:** work on local branch `integration`; advance `build/2026-12-10` only by `git merge --ff-only integration` after `scripts/checkpoint-verify.sh` passes.
- `astro` not on PATH inside nested `cd site &&` script → use `bun run --cwd site <script>`.
