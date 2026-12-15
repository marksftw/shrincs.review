# 5091 — `site-publish` never moves the `site-current` tag; T1-site-current bypass is maintainers only

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A (single rolling release `site-current`), §2.3 D (Ruleset T1 "bypass: [maintainers] /
publish workflow"), T-25; ADR 5051, 5052

## Context
Ruleset `T1-protected-tags-site-current` restricts creating, updating and deleting `refs/tags/site-current`.
Before this ADR, `site-publish` moved the tag with `gh api -X PATCH git/refs/tags/site-current` using
`GITHUB_TOKEN`, and the ruleset listed the GitHub Actions integration (ID 15368, UNVERIFIED) as a bypass actor so
that the move would work. Two problems:
- It is UNVERIFIED that a ruleset accepts GitHub Actions as a bypass actor, and that a `GITHUB_TOKEN` push counts
  as that actor. If it doesn't, the apply fails or the bypass never applies. A bypass that does work lets *any*
  workflow in the repo, including one changed in a PR branch that runs on `push`, rewrite the tag.
- Nothing reads the tag. The site-deployer reads the release by tag name and trusts only `site-current.json`. The
  attestation binds that file to the commit, the run and the digest (ADR 5050/5051).

## Options considered
1. Keep the Actions bypass and the tag move. Rejected: unverified and broader than needed.
2. Push the tag with an App token. Rejected: it would put a credential in Actions, which 03 §2.3 D forbids.
3. Never move the tag. `site-publish` replaces the release assets only, and asset uploads are not ref updates,
   so rulesets don't apply to them. The tag stays where the release was first created. Chosen.

## Decision
- `site.yml` drops the tag move. It creates the release only when there is none, and if that creation is blocked
  it fails with an error that points to `docs/runbooks/creating-main.md`.
- `T1-protected-tags-site-current` has the maintainers team as its only bypass. `var.github_actions_app_id` is
  removed from `modules/github`.
- The release (and its tag) is created once: by the first `site` run on `main` before T1-site-current is applied,
  or by a maintainer with `gh release create site-current --target main --prerelease --latest=false`.
- `scripts/test/workflows.test.ts` fails if `site-publish` writes a git ref.
  `infra/tests/policy/decisions.test.ts` fails if T1-site-current gets an Integration bypass.

## Consequences
- The `site-current` tag points at the first published commit, not the current one. Use `site-current.json` (or
  `gh release download site-current -p site-current.json`) to see what is published. The release notes say so.
- Plan-visible: `module.github[0].github_repository_ruleset.site_current_tag` is updated in place (one bypass
  actor removed). This matters only where `enable_github = true` was applied before.
- If the release is ever deleted, a maintainer recreates it. The workflow token cannot.
