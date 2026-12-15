# 0026 — The R1 board: re-pin model, task ID range and question tasks

Status: ACCEPTED (owner request, session 10b) for the feature; design choices marked **[design choice]**.
Date: 2026-12-11
Spec references: 01 §4 (task states), REQ-755 (tasks/ approval), ADR 0016 (follow-ups and leads), ADR 0021 (R1),
ADR 0023 (first-party node).

## Context
R1 is on `main`. When the API release goes live, every R0 task becomes `stale-baseline`. The owner wants a full R1 board
before then. The live production state (`/work/inputs/seed/live-tasks.json`, 00:46Z) also shows that the API has issued
**TASK-000116..216 to synthetic object-review tasks**. The session-9 seed tasks on `main` use TASK-000116..121, and
`importRepo` (`api/src/tasks.ts`) updates an existing row with the same ID, so importing them would overwrite live
synthetic tasks.

## Decision
1. **Re-pin model: an R1 pin on the same task [design choice].** An R0 task whose `SHRINCS.md` ranges are unchanged
   between `5a6878a` and `4a01ad5` (difflib over whitespace-normalised lines; every line maps and the range stays
   contiguous) keeps its ID. Its file gets `baseline: R1`, `PIN-R1-*` pins, new line ranges, blobs and permalinks, plus
   a "Re-pinned from R0" paragraph with the R0 range and an R0 permalink. Fulfilled slots stay with the task ID, so
   progress carries over with no API change. The R0 version stays in git history and in that paragraph.
2. **Changed sections: not re-opened.** The R0 file stays as it is. It goes `stale-baseline` and keeps its history and
   reviews. Its successor is a **new task with a `supersedes` link** (inverse "superseded by" on the site):
   - plain spec-section reviews are replaced by the per-section **delta tasks**;
   - other changed tasks (implementation comparisons, edge cases, proof-to-spec checks, graph curation) get an "R1
     re-check" successor with mapped ranges and the remaining slot count (`slots − fulfilled`, from the live state);
   - a changed task with no remaining slots gets no successor, because its work is done at R0 and the delta tasks
     cover the change.
3. **IDs [design choice].** New tasks start at **TASK-000301**, leaving headroom above the live counter (next 217).
   The five session-9 seeds TASK-000116..120 move to TASK-000301..305 with the same content. TASK-000121 (re-pin) is
   **removed**, not retired: this work completes it, and a retired file at that ID would itself overwrite the live
   synthetic TASK-000121. The removal is safe because the API never imported the file tasks: the release was held,
   and the removed-from-main pass only touches non-synthetic rows. `scripts/test/baseline-r1.test.ts` guards the range.
4. **Questions as `lead-research` tasks [design choice].** A lead file needs a QST- question, which needs a GitHub
   Discussion URL (no GitHub from the build box), or a merged follow-up (5 per PR, 10 per person per 7 days). Twenty
   questions do not fit either route, so they are `lead-research` tasks titled "Question: …". This is the same
   pattern session 9 used for LEAD-A..E. After merge, triage can turn any of them into a `leads/` file.
5. **Skill tracks.** The schema has `general`, `engineering`, `cryptography`, `formal-methods` and `writing`. C++,
   Rust, Bitcoin script and testing work maps to `engineering`, and docs work maps to `writing`. No new kinds or
   tracks.

## Consequences
- Counts and the per-task mapping are in the session-10b hand-off (BUILD-LOG.md) and PR-BODY.md.
- Before merging, the operator checks that the live TASK counter is still below 301.
- Re-pinned tasks that were `full` or `awaiting-outcome` stay in those states.
