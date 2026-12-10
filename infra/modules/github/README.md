# modules/github

The repository rulesets and the label set for the `CONTENT_REPO` (`var.content_repo`). It is applied **by hand from the admin box** with the optional offline-key `shrincs-review-admin` App (03 §2.3 D, Q-I7). `envs/prod` wires it only when `enable_github = true`. The provider reads its App credentials from environment variables during that session, never from code or state.

- **Ruleset M** (`~DEFAULT_BRANCH`): PR required, Code Owners review on, no force-push and no deletion, **no bypass actors**. The required check is `shrincs-gate`, **pinned to the `shrincs-review-bot` App ID** (T-22). The merge queue is squash-only and takes up to 50 entries or waits 15 minutes.
- **Ruleset B1** (`refs/heads/orchestrator/**`): restricts create, update, delete and force-push. The bypass actors are the maintainers team and `shrincs-review-orchestrator`.
- **Ruleset B2** (every branch except main, `orchestrator/**` and `gh-readonly-queue/**`): the same restrictions, with only maintainers as bypass actors.
- **Ruleset T1**, in two rulesets: `refs/tags/protocol-v*` with maintainers as the only bypass actor, and `refs/tags/site-current` with maintainers plus the GitHub Actions integration (the site-publish workflow moves the pointer).
- **Labels** follow the 01 §7.4 namespaces: `kind:`, `state:`, `sev:claimed-*` and `sev:verified-*` (the C25 levels), `hygiene:`, `triage:` and `gate:ok-to-run`.

Implements: 03 §2.3 D (Rulesets, CODEOWNERS interplay), §2.3 E. Requirements: REQ-701, REQ-751, REQ-755, REQ-585. Threats: T-21, T-22, T-23, T-31.

**Manual checklist.** These org settings are not in this module, either because the provider can't express them safely or because they need owner identity data such as a billing email. They also feed the read-only drift check:
- Require 2FA for members, and set the base permission to Read.
- Fork PR workflows: "Require approval for first-time contributors" at least.
- Default `GITHUB_TOKEN` permissions: restricted. Actions may not create or approve PRs.
- Require actions pinned to a full-length commit SHA.
- **No self-hosted runners** registered at all.
- No Actions secrets at repo, org or environment level.
- Secret Scanning and Push Protection on, and Private Vulnerability Reporting on.
- Repo squash-merge message preset set to "Pull request title and commit details".

UNVERIFIED:
- The `merge_queue` block and its field names in the pinned provider.
- The GitHub Actions integration ID (15368) used for the `ci-merge-group` pin and the T1 publish bypass.
- `required_approving_review_count = 0`. 03 §9 #4 says "no required approvals overall", and Code Owners review still applies.
- Whether B2 should restrict `update`.
- `ci-merge-group` is not added as a required check here. 03 §2.3 D pins it to GitHub Actions on `merge_group` only, and a ruleset required check would also apply to PRs.
