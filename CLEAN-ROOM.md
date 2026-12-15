# Clean-room statement

shrincs.review is built under a clean-room process (C1, G17, REQ-1320). No code, text, styling or assets were taken
from other projects' sites, and nothing was forked. This file is authored by clean-side implementers **solely from
the sanitized clean-room provenance facts in Appendix A.5 of the neutral specification** (`docs/01-neutral-spec.md`).

## Process

1. **Observation.** Dirty-side observers, who never write implementation code, recorded only the public behaviour
   and public API metadata of other agent-swarm projects on 2026-12-10. They read no reference source code and no
   JS or CSS bundles; raw page captures and unused personal forks were deleted before implementation.
2. **Neutral specification.** A functional specification was drafted in original wording.
3. **Audit.** Two independent spec-review and adversarial audit passes on 2026-12-10 verified zero copied expression
   and resolved all architectural decisions.
4. **Clean implementation.** Fresh builders on a clean machine (never the planning machine) received only
   `docs/01-neutral-spec.md`, `docs/02-shrincs-baseline.md` and `docs/03-infrastructure.md`.
5. **Pre-launch check.** A dirty-side n-gram similarity check runs on `protocol/protocol.txt`, the task templates
   and the site copy before the public launch (REQ-1323); only pass/fail and line numbers return to the clean side.

## Provenance facts

| Date | Role | Side | Materials accessed | Permitted in implementation? |
|---|---|---|---|---|
| 2026-12-10 | Project Owner | Bridge / Approver | Public user familiarity with agent-swarm websites; authored the project goals and resolved architectural decisions | Approves PRs and governance; any code the owner writes is checked by a second clean-side reviewer |
| 2026-12-10 | Planning Orchestrator and Bridge Auditors | Dirty / Bridge | Project goals, license headers, public-behaviour observation summaries, and docs 01–03 (ran mechanical 4/5/6-gram checks confirming no copied reference phrasing) | **Excluded** from writing implementation code, `protocol/protocol.txt`, templates or site copy |
| 2026-12-10 | Public-Behaviour Observers | Dirty | Public web pages and read-only GitHub metadata only (no source-code clones, no JS/CSS bundles) | **Excluded** from implementation |
| 2026-12-10 | SHRINCS Baseline Surveyors | Clean for C1 | Public SHRINCS upstream repositories only (never the reference swarm sites) | Permitted under C1; link-and-pin rules (C17) apply |
| 2026-12-10 | Infrastructure Authors | Clean for C1 | Project goals and a read-only AWS inventory | Permitted |
| Build phase | Clean-Side Implementers | **Clean** | **Only docs 01, 02 and 03** | **Yes**: sole authors of all MIT platform code, protocol text, templates and site copy |

**This implementation was produced by clean-side implementers in the build phase from docs 01–03 only.**

## SHRINCS material

Separately from the clean room, upstream SHRINCS material is linked and pinned, never copied (C17). See
[baseline/THIRD_PARTY.md](baseline/THIRD_PARTY.md).
