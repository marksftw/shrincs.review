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
  issues are limited to changed paths. Validation runs on the head commit, not a merge result.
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
