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

## Update 2026-12-12 (owner decision): three maintainers

"portlandhodl and nhmailton1 can be maintainers." (the second login is `nhamilton1`.)

- **Roster.** `governance/maintainers.yaml` now lists `Rob1Ham` (6456095), `portlandhodl` (3104223) and `nhamilton1`
  (86306035). The two new entries are an owner decision made outside criteria 1 and 2 of `governance/criteria.md`
  (recorded there). Both already held the repository role Admin; no GitHub setting changes with this ADR update.
- **CODEOWNERS** names the three logins on every rule. The Decision above (one name until a team exists) is extended,
  not replaced: the logins are still listed directly, because a team that lacks a member or write access would match
  nobody. `scripts/test/github-hygiene.test.ts` now checks CODEOWNERS against the roster: every owner is a roster
  login (or `shrincsnet/maintainers`), and every roster login owns every REQ-701 path.
- **Normal path for platform PRs.** A platform PR is approved by a maintainer other than its author and merged
  through the merge queue. That satisfies both Code Owners review and `shrincs-gate`'s `platform-approval-required`
  (approval by a roster maintainer who is not the PR author). This holds for the owner's own PRs too.
- **Admin bypass is the fallback only.** Ruleset `M-main` keeps the Admin bypass (`bypass_mode = "always"`). Use it
  only when the normal path cannot work: no other maintainer is available in the time the change needs, or the gate
  or the merge queue is itself broken and the fix has to land to repair it. State the reason in the PR and run the
  trailer audit on the result. This supersedes the "Exit" item above (remove the bypass when a second maintainer
  exists); removing it stays an option for the owner and is a ruleset change, not part of this update.
- **Security trade-off, restated.** The mitigation "the owner is the only repo admin" no longer holds: three
  accounts hold the Admin role and each can bypass Ruleset M. What remains: every bypass shows in Rule insights and
  the org audit log, and the post-merge trailer audit flags a commit on `main` without the trailers.
- **Conflicts of interest.** Maintainers never approve, veto or adjudicate work they authored or reviewed
  (GOVERNANCE.md). The gate does not count an approval from the PR author. For `tasks/`, `leads/` and `baseline/`
  it also does not count an approver the Task API reports as involved: author, co-author, lease holder, conflicts
  register, suspended, flagged cluster, or two reviewed subjects of the same author in 30 days. The last reason can
  apply between maintainers who also review each other's records; the platform approval is not affected by it. The
  bootstrap sole-maintainer fallback in GOVERNANCE.md applies only while the roster has a single member, so it is no
  longer in use.
- **What reads the roster.** The gate (hygiene Lambda) reads `governance/*.yaml` from `main` at run time and caches
  it for at most 5 minutes. The Task API reloads it on every content sync (ADR 0031). The site reads it at build.
  None of them needs a release for a roster change.
