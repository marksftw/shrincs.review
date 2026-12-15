#!/usr/bin/env bash
# Maintainer merge path for PRs the merge-queue Lambda skips by design (kind:platform / platform paths, REQ-753;
# ADR 5034) and that `gh pr merge` can't merge (auto-merge is off): check, then add to GitHub's merge queue.
#
#   scripts/maintainer/enqueue-pr.sh <pr-number> [--repo owner/name] [--sha <head-oid>] [--dry-run]
#
# Refuses unless: the PR is open, not a draft, based on the default branch; a reviewer other than the author approved
# the CURRENT head commit and no review decision blocks it; the newest `shrincs-gate` check run on the head, from App
# `shrincs-review-bot`, is completed/success; and (with --sha) the head is the commit you reviewed. Then it runs the
# GraphQL `enqueuePullRequest(input: {pullRequestId, expectedHeadOid})`, so a push after the checks can't slip in.
# Needs `gh` (logged in as a maintainer) and `jq`. docs/runbooks/creating-main.md "Maintainer merge path".
set -euo pipefail

REPO="${GH_REPO:-shrincsnet/shrincs.review}"
CHECK="${SHRINCS_GATE_CHECK:-shrincs-gate}"
CHECK_APP="${SHRINCS_GATE_APP:-shrincs-review-bot}"
PR=""
WANT_SHA=""
DRY=0

die() { echo "enqueue-pr: $*" >&2; exit 1; }
usage() { echo "usage: $0 <pr-number> [--repo owner/name] [--sha <head-oid>] [--dry-run]" >&2; exit 2; }

while [ $# -gt 0 ]; do
  case "$1" in
    --repo) [ $# -ge 2 ] || usage; REPO="$2"; shift 2 ;;
    --sha) [ $# -ge 2 ] || usage; WANT_SHA="$2"; shift 2 ;;
    --dry-run) DRY=1; shift ;;
    -h|--help) usage ;;
    -*) usage ;;
    *) [ -z "$PR" ] || usage; PR="$1"; shift ;;
  esac
done
[[ "$PR" =~ ^[1-9][0-9]{0,9}$ ]] || usage
[[ "$REPO" =~ ^[A-Za-z0-9-]{1,39}/[A-Za-z0-9._-]{1,100}$ ]] || die "bad --repo: $REPO"
# Protocol F4 / ADR 0018: never write outside the shrincsnet organisation.
[ "$(printf '%s' "${REPO%%/*}" | tr 'A-Z' 'a-z')" = shrincsnet ] || die "refusing --repo $REPO: outside the shrincsnet organisation (protocol F4)"
[ -z "$WANT_SHA" ] || [[ "$WANT_SHA" =~ ^[0-9a-f]{40}$ ]] || die "--sha must be a full 40-hex commit id"
command -v gh >/dev/null || die "gh not found"
command -v jq >/dev/null || die "jq not found"

pr_json=$(gh pr view "$PR" --repo "$REPO" --json id,number,state,isDraft,baseRefName,headRefOid,author,reviewDecision,latestReviews) \
  || die "gh pr view $PR failed"
default_branch=$(gh api "repos/$REPO" --jq .default_branch) || die "cannot read the default branch of $REPO"

field() { jq -r "$1" <<<"$pr_json"; }
id=$(field '.id')
head=$(field '.headRefOid')
author=$(field '.author.login')
[ "$(field '.state')" = OPEN ] || die "PR #$PR is $(field '.state'), not OPEN"
[ "$(field '.isDraft')" = false ] || die "PR #$PR is a draft"
[ "$(field '.baseRefName')" = "$default_branch" ] || die "PR #$PR is based on $(field '.baseRefName'), not $default_branch"
[[ "$head" =~ ^[0-9a-f]{40}$ ]] || die "PR #$PR has no head commit id"
[ -n "$id" ] && [ "$id" != null ] || die "PR #$PR has no node id"
if [ -n "$WANT_SHA" ] && [ "$WANT_SHA" != "$head" ]; then
  die "head moved: PR #$PR head is $head, you reviewed $WANT_SHA"
fi

# Approval: GitHub's decision must not block, and someone other than the author approved this exact head.
decision=$(field '.reviewDecision // ""')
case "$decision" in
  CHANGES_REQUESTED|REVIEW_REQUIRED) die "PR #$PR review decision is $decision" ;;
esac
approvers=$(jq -r --arg head "$head" --arg author "$author" \
  '[.latestReviews[]? | select(.state == "APPROVED" and .author.login != $author and (.commit.oid // "") == $head) | .author.login] | unique | join(",")' <<<"$pr_json")
[ -n "$approvers" ] || die "PR #$PR has no approval of head $head by someone other than $author"

# Gate: the newest shrincs-gate run on the head, from the bot App, completed/success.
runs=$(gh api "repos/$REPO/commits/$head/check-runs?check_name=$CHECK&per_page=100") || die "cannot read check runs for $head"
gate=$(jq -r --arg app "$CHECK_APP" --arg head "$head" \
  '[.check_runs[]? | select(.app.slug == $app and .head_sha == $head)] | sort_by(.started_at // "") | last | if . == null then "missing" else "\(.status)/\(.conclusion)" end' <<<"$runs")
[ "$gate" = completed/success ] || die "$CHECK on $head from $CHECK_APP is $gate, not completed/success"

echo "PR #$PR ($REPO): head $head, approved by $approvers, $CHECK success"
query='mutation($id: ID!, $oid: GitObjectID!) { enqueuePullRequest(input: {pullRequestId: $id, expectedHeadOid: $oid}) { mergeQueueEntry { position state } } }'
if [ "$DRY" = 1 ]; then
  echo "dry run: would run gh api graphql enqueuePullRequest(pullRequestId: $id, expectedHeadOid: $head)"
  exit 0
fi
out=$(gh api graphql -f query="$query" -f id="$id" -f oid="$head") || die "enqueuePullRequest failed"
pos=$(jq -r '.data.enqueuePullRequest.mergeQueueEntry | if . == null then "?" else "\(.position) (\(.state))" end' <<<"$out")
echo "enqueued: PR #$PR at merge queue position $pos"
