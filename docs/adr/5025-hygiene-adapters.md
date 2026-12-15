# 5025 — hygiene adapters: trusted config, head tree, people and approvers

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 §5.9, §7.4, REQ-562, REQ-762, REQ-813; 03 §2.3 D

## Context
The hygiene ports need policy, a maintainer roster, file contents and sizes, tiers, open-PR counts and approver
involvement. The Task API has no per-person or involvement route, and `broker-hygiene` has no `members` permission.

## Decision
- Policy and governance YAML are read from the default branch (`DEFAULT_BRANCH`, default `main`) and cached 5 min.
  A PR can never change the policy or roster used to judge it. Maintainers = `governance/maintainers.yaml` ids.
- The PR head is downloaded once as a tarball and extracted into `/tmp` by `lib/tar.ts`. That copy is used for file
  reads, sizes, binary detection and `validate`. `validate` runs `validateContent` with the trusted policy and roster;
  issues are limited to changed paths. ~~Validation runs on the head commit, not a merge result.~~ (See the
  2026-12-12 update: `validate` runs on the merge result.)
- Tier comes from the public `/api/v1/snapshot` (cached 60 s). Open-PR count comes from one GitHub search call.
  A person not in the snapshot makes `person()` throw, so the handler falls back to its "unknown → T1" rule.
- Approver involvement: maintainers count as uninvolved. Everyone else counts as involved (fail closed), so the
  "2 independent T3 approvals" path stays off until the API exposes involvement (gap).
- Labels: only `kind:`/`state:`/`sev:`/`hygiene:` are added or removed, and only as a diff against the current
  labels. `triage:`/`gate:` are never touched. Close = `PATCH state=closed`, and no comment is ever posted.
- Merge-group PRs: the head_ref's `pr-<n>` plus `(#n)` in the subjects of the compare(base, head) commits.
- Discussions: hygiene creates none today, so the `DISCUSSION_QUEUE_URL` token bucket is not implemented. SQS
  records sent to hygiene are acknowledged and logged.

## Consequences
The API should add an HMAC route that returns tier, open PRs and involvement. Until then, T3 dual approval is off.

## Update 2026-12-10 (lead)
Superseded in part by ADR 5014: `approvers` now asks `POST /internal/approvals/involvement`, so independent T3
approvals count. With no author context, or on an API failure, the adapter still fails closed as described above.

## Update 2026-12-12 (gate validates the merge result)
ADR 0016 applies tree-wide rules (`follow-up.rate-limit`, duplicates, promotion) to the merged tree, and CI's `check`
runs on GitHub's merge ref. The gate validated the bare head tree, so a branch behind `main` could pass the gate while
`check` failed (seen on PRs 557, 569, 573, 585, 591 and 600). `validate` now runs on the merge result:
- **Pull request and review events:** GitHub's test merge commit (`merge_commit_sha`, the tip of
  `refs/pull/<n>/merge`), and only when it is a merge of the PR's current head (two parents, the second is the head).
  This is the commit `check` runs on. GitHub builds it when the PR is opened or pushed and does not rebuild it each
  time `main` moves, so its base parent can be older than `main`; requiring the live tip would leave most PRs with
  no gate result.
- **Merge group events:** the merge group's own commit.
- **Not yet available** (`mergeable: null`, or the test merge is of an older head): the PR is read again, up
  to 4 times, 2 s apart. If it is still missing the invocation fails: no check run, label, close or intake is written,
  and Lambda's asynchronous retries run it again. The gate never falls back to the bare head tree, so a missing merge
  result can leave the check absent (which blocks merging) but can never make it pass.
- **Conflict** (`mergeable: false`): the gate fails with `tree.merge-conflict` (reason `schema`) and does not close
  the PR. The head tree is still validated so the author sees the PR's own errors.
- File reads, sizes, binary detection, path rules and the per-PR follow-up cap still use the PR's own diff and head
  tree. The cost is one more tarball and about two more GitHub calls per evaluation.

Not covered: the gate runs on PR events and on GitHub's test merge, so a PR that was within the limits when it was
pushed keeps its passing result after `main` moves. The merge group evaluation and `ci-merge-group` still stop it in
the queue, but nothing marks the PR head as failing, so it can be queued again.
