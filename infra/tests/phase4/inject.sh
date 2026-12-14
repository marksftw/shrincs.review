#!/usr/bin/env bash
# Build a CONTRACT §2 test message and send it to the jobs queue. Prints the job_id (`test-<test_id>`) on stdout.
#   inject.sh <scenario> [--fixture NAME | --fixture-sha HEX] [--market spot|on-demand] [--selftest a,b]
#             [--hold S] [--deadline MIN] [--test-id ID | --label LABEL] [--pr N --head-sha SHA --author-id N]
#             [--dry-run]   (print the message instead of sending it)
# scenario: ok | isolation | tarbomb-size | tarbomb-inodes | spot-requeue | hang | eligibility
source "$(dirname "$0")/lib.sh"
need jq
scenario=${1:-}; shift || true
case "$scenario" in ok|isolation|tarbomb-size|tarbomb-inodes|spot-requeue|hang|eligibility) ;; *) die "unknown scenario '$scenario'" ;; esac
fixture="" sha="" market=spot selftest="" hold=0 deadline="" test_id="" label="$scenario" pr="" head="" author="" dry=0
while [ $# -gt 0 ]; do
  case "$1" in
    --fixture) fixture=$2; shift 2 ;;
    --fixture-sha) sha=$2; shift 2 ;;
    --market) market=$2; shift 2 ;;
    --selftest) selftest=$2; shift 2 ;;
    --hold) hold=$2; shift 2 ;;
    --deadline) deadline=$2; shift 2 ;;
    --test-id) test_id=$2; shift 2 ;;
    --label) label=$2; shift 2 ;;
    --pr) pr=$2; shift 2 ;;
    --head-sha) head=$2; shift 2 ;;
    --author-id) author=$2; shift 2 ;;
    --dry-run) dry=1; shift ;;
    *) die "unknown option $1" ;;
  esac
done
[ -n "$test_id" ] || test_id=$(new_test_id "$label")
[[ "$test_id" =~ ^p4-[a-z0-9-]{1,48}$ ]] || die "bad test id $test_id"
case "$market" in spot|on-demand) ;; *) die "bad market $market" ;; esac
# The dispatcher accepts 0-300 (CONTRACT §2) and the host agent clamps to 300.
{ [[ "$hold" =~ ^[0-9]+$ ]] && [ "$hold" -le 300 ]; } || die "hold 0-300"
[ -z "$deadline" ] || { [[ "$deadline" =~ ^[0-9]+$ ]] && [ "$deadline" -ge 5 ] && [ "$deadline" -le 25 ]; } || die "deadline 5-25"
st_json=$(jq -nc --arg s "$selftest" '$s | split(",") | map(select(. != ""))')
printf '%s' "$st_json" | jq -e 'all(. == "host-isolation" or . == "second-put" or . == "hang-host")' >/dev/null || die "selftest must be a subset of host-isolation,second-put,hang-host"
if [ "$scenario" = eligibility ]; then
  # Same bounds as the dispatcher's parseTestMessage: pr and author_id are positive integers.
  { [[ "$pr" =~ ^[1-9][0-9]{0,9}$ ]] && [[ "$head" =~ ^[0-9a-f]{40}$ ]] && [[ "$author" =~ ^[1-9][0-9]{0,15}$ ]]; } || die "eligibility needs --pr N --head-sha <40 hex> --author-id N (N >= 1)"
  msg=$(jq -cn --arg t "$test_id" --arg jt "$JOB_TYPE" --arg m "$market" --argjson pr "$pr" --arg h "$head" --argjson a "$author" \
    '{type: "test", test_id: $t, scenario: "eligibility", job_type: $jt, market: $m, selftest: [], hold_seconds: 0,
      eligibility: {pr: $pr, head_sha: $h, author_id: $a}}')
else
  [ -n "$sha" ] || sha=$(fixture_sha "${fixture:-$scenario}")
  [[ "$sha" =~ ^[0-9a-f]{64}$ ]] || die "bad fixture sha256"
  msg=$(jq -cn --arg t "$test_id" --arg s "$scenario" --arg jt "$JOB_TYPE" --arg f "$sha" --arg m "$market" \
    --argjson st "$st_json" --argjson h "$hold" --arg d "$deadline" \
    '{type: "test", test_id: $t, scenario: $s, job_type: $jt, fixture_sha256: $f, market: $m, selftest: $st, hold_seconds: $h}
     + (if $d == "" then {} else {deadline_minutes: ($d | tonumber)} end)')
fi
if [ "$dry" = 1 ]; then printf '%s\n' "$msg"; exit 0; fi
need aws
resolve_names
awsj sqs send-message --queue-url "$JOBS_QUEUE_URL" --message-body "$msg" >/dev/null || die "sqs send-message failed"
log "sent $msg"
printf 'test-%s\n' "$test_id"
