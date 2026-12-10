# 0010 — CODEOWNERS names the sole maintainer until a team exists

Status: ACCEPTED (owner decision 2026-12-10)
Date: 2026-12-10
Spec references: 01 REQ-701, REQ-753, REQ-755; 03 §2.3 D (Rulesets, CODEOWNERS), §5.1 action 4; C20

## Context
Session 1 wrote CODEOWNERS with the team `@shrincs-review/maintainers`. The final GitHub home is the `shrincsnet` org
(ADR 0001), and no maintainers team exists there yet. A CODEOWNERS entry that names a team that doesn't exist, or that
lacks write access, matches nobody, so code-owner review would not be enforced on platform paths.

## Decision
Every CODEOWNERS rule names `@Rob1Ham` (numeric ID 6456095, the sole maintainer, ADR 0006) directly. When the owner
creates a `maintainers` team in `shrincsnet` with write access, a maintainer PR replaces `@Rob1Ham` with
`@shrincsnet/maintainers` in one change. `scripts/test/github-hygiene.test.ts` checks that every REQ-701 path has an
owner and that the owner is either `@Rob1Ham` or `@shrincsnet/maintainers`.

## Consequences
- Code-owner review works from the day the ruleset turns on, without a team.
- The owner is the only person who can approve platform paths. That's C20 today. Adding a second maintainer means
  creating the team first.
