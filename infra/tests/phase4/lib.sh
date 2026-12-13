# shellcheck shell=bash
# Shared helpers for the phase 4 operator scripts (03 §5 phase 4; infra/images/runner/CONTRACT.md).
# Sourced, never executed. Runs on the deploy box with operator credentials: bash, aws CLI v2, jq, bun.
#
# Names come from `tofu -chdir=infra/envs/prod output -json` where an output exists, then from the module's
# naming convention, and every one can be overridden from the environment:
#   AWS_REGION (us-east-1)  NAME_PREFIX (shrincs-review)  ACCOUNT_ID
#   JOBS_TABLE  JOBS_QUEUE_URL  STAGING_BUCKET  RESULTS_BUCKET  FIS_TEMPLATE_ID  RUNNER_ROLE_ID
#   DISPATCHER_LOG_GROUP  MAX_RUNNING_VMS (4)  JOB_TYPE (harness-untrusted)
#   TOFU_OUTPUT_JSON (a file with the `tofu output -json` document, instead of running tofu)
#   P4_POLL_SECONDS (15)  FIXTURES_DIR (infra/tests/phase4/fixtures)
set -u -o pipefail

P4_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
REPO_ROOT=$(cd "$P4_DIR/../../.." && pwd)
export AWS_REGION=${AWS_REGION:-us-east-1}
export AWS_PAGER=""
NAME_PREFIX=${NAME_PREFIX:-shrincs-review}
JOB_TYPE=${JOB_TYPE:-harness-untrusted}
P4_POLL_SECONDS=${P4_POLL_SECONDS:-15}
FIXTURES_DIR=${FIXTURES_DIR:-$P4_DIR/fixtures}

die() { printf 'ERROR %s\n' "$*" >&2; exit 2; }
log() { printf '%s %s\n' "$(date -u +%H:%M:%SZ)" "$*" >&2; }
need() { local c; for c in "$@"; do command -v "$c" >/dev/null 2>&1 || die "missing command: $c"; done; }

# aws wrapper: JSON output, region pinned, no pager. Errors go to stderr; the exit code is aws's.
awsj() { aws --region "$AWS_REGION" --output json "$@"; }

_TOFU_JSON=""
tofu_outputs() {
  if [ -z "$_TOFU_JSON" ]; then
    if [ -n "${TOFU_OUTPUT_JSON:-}" ]; then _TOFU_JSON=$(cat "$TOFU_OUTPUT_JSON")
    elif command -v tofu >/dev/null 2>&1; then _TOFU_JSON=$(tofu -chdir="$REPO_ROOT/infra/envs/prod" output -json 2>/dev/null || echo '{}')
    else _TOFU_JSON='{}'; fi
    [ -n "$_TOFU_JSON" ] || _TOFU_JSON='{}'
  fi
  printf '%s' "$_TOFU_JSON"
}
# tofu_out name... -> the first output that exists (scalar value), else empty
tofu_out() {
  local n v
  for n in "$@"; do
    v=$(tofu_outputs | jq -r --arg n "$n" '.[$n].value // empty | if type == "string" then . else empty end' 2>/dev/null)
    [ -n "$v" ] && { printf '%s' "$v"; return 0; }
  done
  return 0
}

account_id() {
  [ -n "${ACCOUNT_ID:-}" ] || ACCOUNT_ID=$(awsj sts get-caller-identity | jq -r .Account) || die "sts get-caller-identity failed"
  printf '%s' "$ACCOUNT_ID"
}

# Resolve every name once (call before using them).
resolve_names() {
  JOBS_TABLE=${JOBS_TABLE:-$(tofu_out runner_jobs_table_name jobs_table_name)}
  JOBS_TABLE=${JOBS_TABLE:-$NAME_PREFIX-jobs}
  STAGING_BUCKET=${STAGING_BUCKET:-$(tofu_out runner_staging_bucket staging_bucket)}
  RESULTS_BUCKET=${RESULTS_BUCKET:-$(tofu_out runner_results_bucket results_bucket)}
  if [ -z "$STAGING_BUCKET" ] || [ -z "$RESULTS_BUCKET" ]; then
    local acct; acct=$(account_id)
    STAGING_BUCKET=${STAGING_BUCKET:-$NAME_PREFIX-staging-$acct}
    RESULTS_BUCKET=${RESULTS_BUCKET:-$NAME_PREFIX-results-$acct}
  fi
  JOBS_QUEUE_URL=${JOBS_QUEUE_URL:-$(tofu_out runner_jobs_queue_url jobs_queue_url)}
  if [ -z "$JOBS_QUEUE_URL" ]; then
    JOBS_QUEUE_URL=$(awsj sqs get-queue-url --queue-name "$NAME_PREFIX-jobs" | jq -r .QueueUrl) || die "cannot resolve the jobs queue URL"
  fi
  FIS_TEMPLATE_ID=${FIS_TEMPLATE_ID:-$(tofu_out runner_fis_spot_requeue_template_id)}
  DISPATCHER_LOG_GROUP=${DISPATCHER_LOG_GROUP:-/aws/lambda/$NAME_PREFIX-dispatcher}
  MAX_RUNNING_VMS=${MAX_RUNNING_VMS:-4}
  export JOBS_TABLE STAGING_BUCKET RESULTS_BUCKET JOBS_QUEUE_URL FIS_TEMPLATE_ID DISPATCHER_LOG_GROUP MAX_RUNNING_VMS
}

# Unique id of IAM role shrincs-runner-io: the per-VM S3 key prefix is `<role-id>:<instance-id>`.
runner_role_id() {
  if [ -z "${RUNNER_ROLE_ID:-}" ]; then
    RUNNER_ROLE_ID=$(awsj iam get-role --role-name shrincs-runner-io | jq -r .Role.RoleId) || die "iam get-role shrincs-runner-io failed"
    [[ "$RUNNER_ROLE_ID" =~ ^AROA[A-Z0-9]{8,}$ ]] || die "unexpected role id '$RUNNER_ROLE_ID'"
    export RUNNER_ROLE_ID
  fi
  printf '%s' "$RUNNER_ROLE_ID"
}
vm_key() { printf '%s:%s' "$(runner_role_id)" "$1"; }   # vm_key <instance-id>

# DynamoDB typed JSON -> plain JSON.
JQ_UNDDB='def unddb: if type == "object" then
  (if has("S") then .S elif has("N") then (.N | tonumber) elif has("BOOL") then .BOOL elif has("NULL") then null
   elif has("M") then (.M | map_values(unddb)) elif has("L") then (.L | map(unddb))
   elif has("SS") then .SS elif has("NS") then (.NS | map(tonumber)) else map_values(unddb) end)
  else . end;'

# get_row <job_id> -> plain JSON row, or empty when absent
get_row() {
  local key out
  key=$(jq -cn --arg id "$1" '{job_id: {S: $id}}')
  out=$(awsj dynamodb get-item --table-name "$JOBS_TABLE" --key "$key" --consistent-read) || return 1
  printf '%s' "$out" | jq -c "$JQ_UNDDB"' if .Item then (.Item | map_values(unddb)) else empty end'
}

is_terminal() { case "$1" in DONE|FAILED|TIMED_OUT|CANCELLED) return 0 ;; *) return 1 ;; esac; }

# poll_until <timeout-s> <cmd...>: run cmd every P4_POLL_SECONDS until it succeeds; 1 on timeout
poll_until() {
  local limit=$1; shift
  local start; start=$(date +%s)
  while :; do
    "$@" && return 0
    [ $(( $(date +%s) - start )) -ge "$limit" ] && return 1
    sleep "$P4_POLL_SECONDS"
  done
}

# wait_row <job_id> <timeout-s> -> prints the terminal row JSON; 1 on timeout (prints the last row seen)
wait_row() {
  local id=$1 limit=$2 row="" st start; start=$(date +%s)
  while :; do
    row=$(get_row "$id" 2>/dev/null || true)
    st=$(printf '%s' "$row" | jq -r '.state // empty' 2>/dev/null)
    if is_terminal "$st"; then printf '%s\n' "$row"; return 0; fi
    if [ $(( $(date +%s) - start )) -ge "$limit" ]; then printf '%s\n' "${row:-{\}}"; return 1; fi
    sleep "$P4_POLL_SECONDS"
  done
}

# wait_field <job_id> <timeout-s> <jq-filter-that-yields-true> -> row JSON when the filter holds
wait_field() {
  local id=$1 limit=$2 f=$3 row start; start=$(date +%s)
  while :; do
    row=$(get_row "$id" 2>/dev/null || true)
    if [ -n "$row" ] && [ "$(printf '%s' "$row" | jq -r "$f" 2>/dev/null)" = true ]; then printf '%s\n' "$row"; return 0; fi
    if [ $(( $(date +%s) - start )) -ge "$limit" ]; then printf '%s\n' "${row:-{\}}"; return 1; fi
    sleep "$P4_POLL_SECONDS"
  done
}

instance_state() {
  awsj ec2 describe-instances --instance-ids "$1" | jq -r '.Reservations[0].Instances[0].State.Name // "unknown"'
}
is_gone() { case "$(instance_state "$1" 2>/dev/null)" in terminated|shutting-down) return 0 ;; *) return 1 ;; esac; }

# console_lines <instance-id> -> the JSON part of every `SHRINCS-AGENT ` line on the serial console
console_lines() {
  awsj ec2 get-console-output --instance-id "$1" --latest | jq -r '.Output // ""' | tr -d '\r' | grep -o 'SHRINCS-AGENT {.*}' | sed 's/^SHRINCS-AGENT //' || true
}

# fixture_sha <name> -> sha256 from FIXTURES_DIR/fixtures.txt (written by make-fixtures.sh)
fixture_sha() {
  local f="$FIXTURES_DIR/fixtures.txt" s
  [ -r "$f" ] || die "no $f: run make-fixtures.sh first"
  s=$(awk -v n="$1" '$1 == n { print $2 }' "$f")
  [[ "$s" =~ ^[0-9a-f]{64}$ ]] || die "fixture $1 not in $f"
  printf '%s' "$s"
}

# new_test_id <label> -> p4-<label>-<utc>-<4 hex>  (CONTRACT §2: ^p4-[a-z0-9-]{1,48}$)
new_test_id() {
  local id
  id="p4-$1-$(date -u +%Y%m%dt%H%M%S)-$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n')"
  [[ "$id" =~ ^p4-[a-z0-9-]{1,48}$ ]] || die "bad test id $id"
  printf '%s' "$id"
}

# fetch_result <instance-id> <dest-file>: download results/<role-id>:<iid>/result.tar.zst
fetch_result() {
  awsj s3 cp --only-show-errors "s3://$RESULTS_BUCKET/results/$(vm_key "$1")/result.tar.zst" "$2" >&2
}

read_result() { bun "$P4_DIR/read-result.ts" "$@"; }

# Verdict helpers. Results accumulate in P4_RESULTS (one "PASS|FAIL test detail" per line).
P4_RESULTS=""
verdict() { # verdict PASS|FAIL <test> <detail...>
  local v=$1 t=$2; shift 2
  printf '%s %s %s\n' "$v" "$t" "$*"
  P4_RESULTS="$P4_RESULTS$v $t"$'\n'
}
