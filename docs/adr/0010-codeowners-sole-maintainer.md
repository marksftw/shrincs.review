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

## Update 2026-12-10 (owner decision): repo admins bypass Ruleset M

- **Problem.** On their own PRs the sole maintainer can satisfy neither Code Owners review (GitHub never counts the
  author's own review) nor `shrincs-gate`'s "approval by a maintainer who is not the author" for platform paths. With
  one maintainer, every platform PR from the owner would stay blocked.
- **Decision.** Ruleset `M-main` gets one bypass actor: the repository role **Admin** (`RepositoryRole`, ID 5),
  `bypass_mode = "always"`. The owner tried `pull_request` first; while a merge queue is required GitHub did not
  offer the bypass merge option, so `always` is the only working mode. `infra/modules/github` (`main.tf`, README
  checklist step 2) and `scripts/test/github-hygiene.test.ts` encode it.
- **Security trade-off.** An admin can push or merge to `main` with no review, no `shrincs-gate` and no merge
  queue. Mitigations: the owner is the only repo admin and contributors never get the role; every bypass shows in
  Rule insights and the org audit log; the post-merge trailer audit (`docs/runbooks/creating-main.md` step 10)
  flags a commit on `main` without the `Agent:`/`Task:`/`Signed-off-by:` trailers. Non-admins are unaffected.
- **Exit.** When a second maintainer exists (the `maintainers` team above), remove the bypass so that every PR
  again needs a code owner other than its author. ADR 5092 "Update 2026-12-10" records the ruleset side.

## Consequences (updated)
- The owner merges their own platform PRs by admin bypass, not by a second review. While C20 (one maintainer)
  holds, the owner's own platform PRs get no independent review; this is the recorded exception.
