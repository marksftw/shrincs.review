# 5093 — The squash commit of PR #6 split `Signed-off-by:` from `Agent:`/`Task:`

Status: PROPOSED

## Context
- The first merge into `main` (PR #6, `367cb3c`) was squashed with the repo default preset
  (`squash_merge_commit_title = COMMIT_OR_PR_TITLE`, `squash_merge_commit_message = COMMIT_MESSAGES`). Its body ends
  `Agent: …`, `Task: none`, a blank line, then `Signed-off-by: Rob1Ham <6456095+Rob1Ham@users.noreply.github.com>`.
  `git interpret-trailers --parse` sees only `Signed-off-by`.
- ADR 5092 and `infra/modules/github/README.md` assumed that the body is the commit's message verbatim, so the
  three trailers stay one paragraph.
- The documented preset "Pull request title and commit details" is `PR_TITLE` + `COMMIT_MESSAGES`. It differs from
  the default only in the **title**. The body comes from `COMMIT_MESSAGES` in both, so it would not have kept the
  trailers together. No other preset does: `PR_BODY` drops the commit trailers (5092), and `BLANK` drops everything.
  GitHub writes `Signed-off-by:` (and `Co-authored-by:`) as a separate final block itself. The signer name here is
  the login, not the commit's author name, which fits that. UNVERIFIED: whether the PR's own commit had all three
  in one paragraph. The PR head commit was not in the bundle.
- `hygiene` gates on the PR's own commits, in `pull_request` and in `merge_group` (it re-evaluates each PR in the
  group). It never parses the squash commit, so this shape does not block merges.

## Decision (proposed)
- Operator: still set the documented preset ("Pull request title and commit details"). The title is then always
  `<PR title> (#n)`, which `hygiene` relies on for merge groups. Don't expect it to change the body.
- Accept this shape for commits on `main`. The provenance rule for a squash commit becomes: the last paragraph
  holds `Signed-off-by:` lines (possibly only those), and `Agent:` and `Task:` are in that paragraph or the
  paragraph just before it. Gate PR commits as before (one paragraph with all three).
- Follow-up, not done in session 5: teach the post-main audit (`creating-main.md` trailer check) and the
  squash-shape case in `scripts/test/github-hygiene.test.ts` to accept this layout. Keep `checkCommits` strict
  for PR commits.

## Consequences
- Plain `git interpret-trailers --parse` on `main` shows only `Signed-off-by`. Tools that need `Agent`/`Task` from
  `main` read the last two paragraphs.
- No GitHub setting change is needed for correctness. Nothing in this ADR was changed on GitHub.

## Update 2026-12-10: follow-up done

- Every squash commit on `main` since #6 has this shape. Examples: #43, #44, #45 end `Agent: …`, `Task: TASK-…`, a
  blank line, then `Signed-off-by: <login> <id+login@users.noreply.github.com>` and `Co-authored-by:` lines (#14 also
  has two blank lines before `Agent:` and a third `Co-authored-by:`). GitHub writes the last paragraph.
- `checker/src/pr.ts` `parseMainTrailers` / `checkMainCommits` implement the rule above for commits on `main`: the last
  paragraph is a trailer paragraph; if it has neither `Agent:` nor `Task:`, it may hold only `Signed-off-by:` and
  `Co-authored-by:`, and the paragraph just before it (after at least a subject) must be a trailer paragraph. Then
  exactly one `Agent: <tool>/<model>`, one `Task: <TASK-id|none>` and at least one `Signed-off-by: Name <email>`.
- `scripts/audit-main-trailers.ts [<range>]` is the post-main audit (`docs/runbooks/creating-main.md` step 10, smoke
  `--post-main`). `scripts/test/github-hygiene.test.ts` tests the observed shapes and the rejections.
- PR commits are unchanged: `checkCommits` (shrincs-gate) still needs one paragraph with all three. The operator's
  publisher on the build box (not in this repo) likewise skips its own trailer check only for commits GitHub confirms
  are on `main`; commits not on `main` are checked as before.
