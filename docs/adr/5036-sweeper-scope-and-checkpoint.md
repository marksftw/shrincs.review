# 5036 — Sweeper: what it corrects, how it resumes, which broker it needs

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 §7.4, §7.5, REQ-741, REQ-732, REQ-742, REQ-754, REQ-762; 03 §2.3 D item 3

## Context
REQ-741 needs a daily drift correction against derived state; REQ-732 needs sweepers to be idempotent, resumable
and bounded. Labels on Discussions are GraphQL-only, finding front matter has no Discussion number, and §7.5 mixes
MVP rules with ones that need the Task API (attention items, re-push rate limits).

## Decision
- **Discussions of findings** (category `findings`): the finding ID is the title prefix `FND-nnnnnn`. Desired
  labels come from `deriveAll(loadRepo(main), defaultContext(...))`: `state:<state>`, `sev:claimed-<level>` and,
  once verified, `sev:verified-<level>`. Only `state:`/`sev:` labels are added or removed.
- **Open PRs**:
  - `kind:` is set from the branch (finding/withdrawal/amendment → `kind:finding`, `r/` → review, `p/` →
    proposal, `orchestrator/` → orchestrator, `m/` → platform). `t/<task>/<lease>` deliverables are left alone,
    because their kind needs the task.
  - Staleness: "no push since" = the earliest `shrincs-gate` run (from the bot) on the current head SHA, since
    hygiene posts one per push. If the newest run is a failure: from 3 days, `hygiene:stale-warning`; from 7
    days, close with `stale` and post `{type: "pr.closed", reason: "stale", lease, lease_release:
    "time-exhausted"}`. A passing gate removes the warning.
  - Conflicts: `mergeable=false`/`dirty` → `hygiene:conflict`, first-seen time kept in the state file across
    days; close `conflict-unresolved` after 3 days.
  - Out of MVP scope here: attention items (the API derives them from `failing_since`), push-storm limits,
    supersession (hygiene).
- `triage:*` and `gate:*` are never added or removed, whatever the desired set says.
- **Resumability**: state in S3 (`sweeper/state.json`): `{day, phase: discussions|prs|done, cursor,
  conflict_since}`. Each page is saved after it is processed. Every invocation stops at 400 GitHub calls or 20 s
  before the Lambda deadline. Schedule it hourly: the first run of a UTC day starts a fresh sweep, and later runs
  resume it or do nothing once it is `done`. Re-processing a page is harmless (diff-based).

## Consequences
- The sweeper needs its own broker (one caller per broker) with `pull_requests:write`, `issues:write`,
  `discussions:write`, `checks:read`, `contents:read` (main tarball). None exists in HCL yet, and there is no
  `sweeper` Lambda, schedule or S3 state prefix there either. `broker-hygiene`'s scope fits, but it already has a
  caller.
- The Task API ignores `reason`/`lease_release` on `pr.closed` today. Releasing the lease as `time-exhausted`
  needs an API change (api package).
