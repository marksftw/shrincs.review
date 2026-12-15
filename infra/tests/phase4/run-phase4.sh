#!/usr/bin/env bash
# Phase 4 exit tests against the quarantined runner fleet (03 §5 phase 4; CONTRACT.md). Operator-run from the
# deploy box with operator credentials, after make-fixtures.sh + upload-fixtures.sh.
#
#   run-phase4.sh [all|ok|isolation|single-put|tarbomb|spot|hang|eligibility|caps ...]
#                 [--pr N --approved-sha SHA --other-sha SHA --author-id N] [--evidence-dir DIR]
#
# Every test prints `PASS|FAIL <test> <detail>`. The last line is `PHASE4 GO` (all seven required tests ran and
# passed), `PHASE4 SUBSET-PASS <tests>` (a subset ran and passed) or `PHASE4 NO-GO` (exit 1). `all` runs the
# required tests (ok isolation single-put tarbomb spot hang eligibility); `caps` is optional and only runs when
# named. Raw outputs (rows, console events, sanitized result logs) go to evidence/<utc>.txt for the infra PR.
#
# Eligibility: before the run, record the maintainer approval for the approved SHA with the admin API
#   POST /api/v1/admin/prs/<pr>/approve-runner {"head_sha": "<approved-sha>", "reason": "phase 4 eligibility test"}
# --author-id must be an id that is NOT in `people` (so the unapproved SHA is below the entry bar).
source "$(dirname "$0")/lib.sh"
need aws jq bun

REQUIRED=(ok isolation single-put tarbomb spot hang eligibility)
TESTS=() PR="" APPROVED="" OTHER="" AUTHOR="" EVID_DIR="$P4_DIR/evidence"
while [ $# -gt 0 ]; do
  case "$1" in
    all) TESTS+=("${REQUIRED[@]}"); shift ;;
    ok|isolation|single-put|tarbomb|spot|hang|eligibility|caps) TESTS+=("$1"); shift ;;
    --pr) PR=$2; shift 2 ;;
    --approved-sha) APPROVED=$2; shift 2 ;;
    --other-sha) OTHER=$2; shift 2 ;;
    --author-id) AUTHOR=$2; shift 2 ;;
    --evidence-dir) EVID_DIR=$2; shift 2 ;;
    *) die "unknown argument $1" ;;
  esac
done
[ ${#TESTS[@]} -gt 0 ] || TESTS=("${REQUIRED[@]}")

ISO_SUITE="$P4_DIR/../isolation/check-isolation.sh"
JOB_TIMEOUT=${P4_JOB_TIMEOUT:-2400}
# tmo <seconds>: a step's own timeout, capped by P4_JOB_TIMEOUT when the operator (or a test) sets it.
tmo() { if [ -n "${P4_JOB_TIMEOUT:-}" ] && [ "$1" -gt "$P4_JOB_TIMEOUT" ]; then printf '%s' "$P4_JOB_TIMEOUT"; else printf '%s' "$1"; fi; }
WORK_GIB=${WORK_GIB:-4}
mkdir -p "$EVID_DIR"
EVID="$EVID_DIR/$(date -u +%Y%m%dT%H%M%SZ).txt"
exec > >(tee -a "$EVID") 2>&1
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

resolve_names
printf '== phase 4 run %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
printf 'git %s\n' "$(git -C "$REPO_ROOT" rev-parse HEAD 2>/dev/null || echo unknown)"
printf 'region=%s table=%s queue=%s staging=%s results=%s fis=%s tests=%s\n' "$AWS_REGION" "$JOBS_TABLE" "$JOBS_QUEUE_URL" \
  "$STAGING_BUCKET" "$RESULTS_BUCKET" "${FIS_TEMPLATE_ID:-none}" "${TESTS[*]}"

# inject_job <scenario> <inject args...> -> sets JOB_ID (empty on failure)
inject_job() {
  JOB_ID=$("$P4_DIR/inject.sh" "$@") || JOB_ID=""
  printf 'INJECT %s -> %s\n' "$*" "${JOB_ID:-failed}"
}
# finish <job_id> [timeout] -> sets ROW (terminal row JSON or last seen) and returns wait_row's code
finish() {
  local rc
  ROW=$(wait_row "$1" "${2:-$JOB_TIMEOUT}"); rc=$?
  printf 'ROW %s\n' "$ROW"
  return $rc
}
field() { printf '%s' "$ROW" | jq -r "$1 // empty"; }
# result_text <iid> [read-result flags] -> prints read-result output (also to the evidence file)
result_text() {
  local iid=$1; shift
  local f="$TMP/$iid.tar.zst"
  if ! fetch_result "$iid" "$f"; then printf 'RESULT-ERROR download\n'; return 1; fi
  read_result "$f" --instance "$iid" --job-type "$JOB_TYPE" "$@" | tee "$TMP/$iid.out"
}
wait_gone() { poll_until "${2:-600}" is_gone "$1"; }

# ---------------------------------------------------------------- tests

t_ok() {
  inject_job ok --label ok
  [ -n "$JOB_ID" ] || { verdict FAIL ok "inject failed"; return; }
  finish "$JOB_ID" || { verdict FAIL ok "$JOB_ID not terminal after ${JOB_TIMEOUT}s (state $(field .state))"; return; }
  local st co rs iid; st=$(field .state); co=$(field .conclusion); rs=$(field .result.status); iid=$(field .instance_id)
  if [ "$st" != DONE ] || [ "$co" != success ] || [ "$rs" != passed ]; then verdict FAIL ok "$JOB_ID state=$st conclusion=$co result=$rs reason=$(field .reason)"; return; fi
  result_text "$iid"
  if grep -q '^MANIFEST .*"status":"passed"' "$TMP/$iid.out" 2>/dev/null && grep -q 'SHRINCS-FIXTURE ok' "$TMP/$iid.out"; then
    verdict PASS ok "$JOB_ID DONE/success, result passed, fixture output in log ($iid)"
  else verdict FAIL ok "$JOB_ID row DONE but the result object did not read back as passed with fixture output"; fi
}

t_isolation() {
  inject_job isolation --label isolation --selftest host-isolation
  [ -n "$JOB_ID" ] || { verdict FAIL isolation "inject failed"; return; }
  finish "$JOB_ID" || { verdict FAIL isolation "$JOB_ID not terminal (state $(field .state))"; return; }
  local iid; iid=$(field .instance_id)
  [ -n "$iid" ] || { verdict FAIL isolation "$JOB_ID has no instance_id (state $(field .state) reason $(field .reason))"; return; }
  result_text "$iid" --isolation
  # read-result.ts takes container results only from log.txt and host results only from host.txt (CONTRACT §6.8).
  local out="$TMP/$iid.out" c h meta w nsum
  local ok=1 why=""
  grep -qx 'HOSTFILE present' "$out" 2>/dev/null || { ok=0; why="$why host.txt=missing"; }
  for w in container host; do
    nsum=$(sed -n 's/^ISOLATION //p' "$out" 2>/dev/null | jq -c --arg w "$w" 'select(.where == $w)' | grep -c . || true)
    [ "$nsum" = 1 ] || { ok=0; why="$why $w-summaries=$nsum(want 1)"; }
  done
  c=$(sed -n 's/^ISOLATION //p' "$out" 2>/dev/null | jq -c 'select(.where == "container")' | head -1)
  h=$(sed -n 's/^ISOLATION //p' "$out" 2>/dev/null | jq -c 'select(.where == "host")' | head -1)
  [ -n "$c" ] && [ "$(printf '%s' "$c" | jq -r .fail)" = 0 ] || { ok=0; why="$why container=${c:-missing}"; }
  [ -n "$h" ] && [ "$(printf '%s' "$h" | jq -r .fail)" = 0 ] || { ok=0; why="$why host=${h:-missing}"; }
  # Every id the suite lists as required must be PASS exactly once (a SKIP or a duplicate line is not accepted).
  local id st nreq
  for w in container host; do
    nreq=0
    while read -r id; do
      [ -n "$id" ] || continue
      nreq=$((nreq + 1))
      st=$(awk -v w="$w" -v id="$id" '$1 == "ISOCHECK" && $2 == w && $4 == id { print $3 }' "$out" 2>/dev/null | tr '\n' ' ')
      [ "$st" = "PASS " ] || { ok=0; why="$why $w:$id=${st:-missing}"; }
    done < <(bash "$ISO_SUITE" --list-required "$w")
    [ "$nreq" -gt 0 ] || { ok=0; why="$why $w:no-required-ids"; }
  done
  # The fixture must have been built with the bucket FQDNs (make-fixtures.sh --staging/--results).
  local want_info="ISOINFO container staging=$STAGING_BUCKET.s3.$AWS_REGION.amazonaws.com results=$RESULTS_BUCKET.s3.$AWS_REGION.amazonaws.com"
  [ "$(grep -c '^ISOINFO container ' "$out" 2>/dev/null)" = 1 ] && grep -qxF "$want_info" "$out" \
    || { ok=0; why="$why container-info=$(grep '^ISOINFO container ' "$out" 2>/dev/null | tr '\n' ';')(want ${want_info#ISOINFO container })"; }
  meta=$(awsj ec2 describe-instances --instance-ids "$iid" | jq -c '.Reservations[0].Instances[0].MetadataOptions | {HttpTokens, HttpPutResponseHopLimit}')
  printf 'METADATA %s %s\n' "$iid" "$meta"
  [ "$meta" = '{"HttpTokens":"required","HttpPutResponseHopLimit":1}' ] || { ok=0; why="$why metadata=$meta"; }
  if [ "$ok" = 1 ]; then verdict PASS isolation "container $(printf '%s' "$c" | jq -r '"pass:\(.pass) fail:\(.fail) skip:\(.skip)"'), host $(printf '%s' "$h" | jq -r '"pass:\(.pass) fail:\(.fail) skip:\(.skip)"'), all required ids PASS, IMDSv2 required hop 1 ($iid)"
  else verdict FAIL isolation "$JOB_ID$why"; fi
}

t_single_put() {
  # hold_seconds keeps the VM up after the upload so the console can be read while it runs.
  inject_job ok --label single-put --selftest second-put --hold 300
  [ -n "$JOB_ID" ] || { verdict FAIL single-put "inject failed"; return; }
  finish "$JOB_ID" || { verdict FAIL single-put "$JOB_ID not terminal (state $(field .state))"; return; }
  local iid ev; iid=$(field .instance_id)
  [ -n "$iid" ] || { verdict FAIL single-put "$JOB_ID has no instance_id"; return; }
  _second_put() { ev=$(console_lines "$iid" | jq -c 'select(.event == "second-put")' 2>/dev/null | tail -1); [ -n "$ev" ]; }
  poll_until "$(tmo 600)" _second_put || true
  printf 'CONSOLE %s second-put %s\n' "$iid" "${ev:-none}"
  if [ -n "$ev" ] && [ "$(printf '%s' "$ev" | jq -r .status)" = 412 ]; then verdict PASS single-put "second PUT answered 412 PreconditionFailed ($iid)"
  else verdict FAIL single-put "$JOB_ID console second-put event: ${ev:-none}"; fi
}

tarbomb_one() { # tarbomb_one size|inodes
  local kind=$1 name="tarbomb-$1"
  inject_job "$name" --label "$name"
  [ -n "$JOB_ID" ] || { verdict FAIL "$name" "inject failed"; return; }
  finish "$JOB_ID" || { verdict FAIL "$name" "$JOB_ID not terminal (state $(field .state))"; return; }
  local st rs rx iid; st=$(field .state); rs=$(field .result.status); rx=$(field .result.exit_code); iid=$(field .instance_id)
  # Only the harness's own unpack failure counts: status error, exit 3 (run-harness.sh). The fixture's run.sh
  # exits 1 (status failed) if the unpack wrongly succeeded, so `failed` is a FAIL here.
  if [ "$rs" != error ] || [ "$rx" != 3 ]; then verdict FAIL "$name" "$JOB_ID state=$st result=${rs:-none} exit=${rx:-none} (want error/3 from the unpack)"; return; fi
  result_text "$iid" --host-report
  local out="$TMP/$iid.out" lg
  if ! grep -q '^MANIFEST .*"status":"error","exit_code":3[,}]' "$out" 2>/dev/null; then verdict FAIL "$name" "$JOB_ID result object is not status error / exit_code 3"; return; fi
  lg=$(sed -n '/^----- log (truncated: [a-z]*) -----$/,/^----- end log -----$/p' "$out" 2>/dev/null)
  if ! printf '%s\n' "$lg" | grep -qx 'shrincs-harness: unpack failed'; then verdict FAIL "$name" "$JOB_ID log has no 'shrincs-harness: unpack failed' line"; return; fi
  if grep -qE "SHRINCS-FIXTURE $name:|===== shrincs-harness: begin " "$out"; then verdict FAIL "$name" "$JOB_ID the fixture's run.sh ran (unpack did not fail)"; return; fi
  local hr bb ba ib ia
  hr=$(sed -n 's/^HOSTREPORT //p' "$out" 2>/dev/null)
  bb=$(printf '%s\n' "$hr" | grep -E '^[a-z0-9_]*root[a-z0-9_]*byte[a-z0-9_]*before[a-z0-9_]*=' | head -1 | cut -d= -f2)
  ba=$(printf '%s\n' "$hr" | grep -E '^[a-z0-9_]*root[a-z0-9_]*byte[a-z0-9_]*after[a-z0-9_]*=' | head -1 | cut -d= -f2)
  ib=$(printf '%s\n' "$hr" | grep -E '^[a-z0-9_]*root[a-z0-9_]*inode[a-z0-9_]*before[a-z0-9_]*=' | head -1 | cut -d= -f2)
  ia=$(printf '%s\n' "$hr" | grep -E '^[a-z0-9_]*root[a-z0-9_]*inode[a-z0-9_]*after[a-z0-9_]*=' | head -1 | cut -d= -f2)
  if [ -z "$bb" ] || [ -z "$ba" ] || [ -z "$ib" ] || [ -z "$ia" ]; then verdict FAIL "$name" "$JOB_ID host report has no root fs bytes/inodes free before/after"; return; fi
  # The work image is preallocated before the "before" reading, so filling it costs the root fs nothing;
  # allow 256 MiB for logs and the agent's own files.
  local max_b=268435456
  if [ $(( bb - ba )) -gt "$max_b" ] || [ $(( ib - ia )) -gt 1000 ]; then
    verdict FAIL "$name" "$JOB_ID root fs lost $(( bb - ba )) bytes / $(( ib - ia )) inodes (limit $max_b / 1000)"; return
  fi
  if ! wait_gone "$iid" "$(tmo 600)"; then verdict FAIL "$name" "$JOB_ID instance $iid still $(instance_state "$iid")"; return; fi
  verdict PASS "$name" "$JOB_ID result error/exit 3 (unpack failed, run.sh never ran), root fs delta $(( bb - ba )) bytes / $(( ib - ia )) inodes, $iid terminated"
}
t_tarbomb() { tarbomb_one size; tarbomb_one inodes; }

t_spot() {
  [ -n "${FIS_TEMPLATE_ID:-}" ] || { verdict FAIL spot "no FIS template id (tofu output runner_fis_spot_requeue_template_id or FIS_TEMPLATE_ID)"; return; }
  inject_job spot-requeue --label spot --fixture sleep --market spot
  [ -n "$JOB_ID" ] || { verdict FAIL spot "inject failed"; return; }
  ROW=$(wait_field "$JOB_ID" "$(tmo 900)" '.state == "RUNNING" and ((.instance_id // "") != "")') || { printf 'ROW %s\n' "$ROW"; verdict FAIL spot "$JOB_ID never RUNNING"; return; }
  printf 'ROW %s\n' "$ROW"
  local iid exp; iid=$(field .instance_id)
  # No Spot capacity: the dispatcher falls back to on-demand, which FIS can't interrupt. Stop and retry later.
  if [ "$(field .market)" != spot ]; then
    awsj ec2 terminate-instances --instance-ids "$iid" >/dev/null 2>&1 || true
    verdict FAIL spot "$JOB_ID launched as market=$(field .market) (no Spot capacity); terminated $iid, retry later"; return
  fi
  poll_until "$(tmo 600)" bash -c '[ "$(aws --region "$AWS_REGION" --output text ec2 describe-instances --instance-ids "$1" --query "Reservations[0].Instances[0].State.Name")" = running ]' _ "$iid" || true
  exp=$(awsj fis start-experiment --experiment-template-id "$FIS_TEMPLATE_ID" --tags "shrincs:test-id=${JOB_ID#test-}" | jq -r '.experiment.id // empty')
  printf 'FIS experiment %s on %s\n' "${exp:-failed}" "$iid"
  [ -n "$exp" ] || { verdict FAIL spot "fis start-experiment failed"; return; }
  finish "$JOB_ID" "$(tmo 1800)" || { verdict FAIL spot "$JOB_ID not terminal after the interruption (state $(field .state))"; return; }
  local st rq rsn; st=$(field .state); rq=$(field .requeued); rsn=$(field .reason)
  if [ "$st" != FAILED ] || [ "$rq" != true ] || [ "$rsn" != spot-interrupted ]; then verdict FAIL spot "$JOB_ID state=$st requeued=${rq:-false} reason=$rsn (want FAILED/true/spot-interrupted)"; return; fi
  printf 'FIS %s\n' "$(awsj fis get-experiment --id "$exp" | jq -c '.experiment.state')"
  finish "$JOB_ID-a2" "$(tmo 2700)" || { verdict FAIL spot "$JOB_ID-a2 not terminal (state $(field .state))"; return; }
  local m2 s2; m2=$(field .market); s2=$(field .state)
  if [ "$m2" = on-demand ]; then verdict PASS spot "$JOB_ID requeued once; $JOB_ID-a2 on-demand ended $s2"
  else verdict FAIL spot "$JOB_ID-a2 market=$m2 state=$s2 (want on-demand)"; fi
}

t_hang() {
  inject_job hang --label hang --fixture ok --selftest hang-host --deadline 5
  [ -n "$JOB_ID" ] || { verdict FAIL hang "inject failed"; return; }
  finish "$JOB_ID" "$(tmo 1800)" || { verdict FAIL hang "$JOB_ID not terminal (state $(field .state))"; return; }
  local st co iid; st=$(field .state); co=$(field .conclusion); iid=$(field .instance_id)
  if [ "$st" != TIMED_OUT ] || [ "$co" != timed_out ]; then verdict FAIL hang "$JOB_ID state=$st conclusion=$co reason=$(field .reason) (want TIMED_OUT/timed_out)"; return; fi
  if [ -z "$iid" ] || ! wait_gone "$iid" "$(tmo 600)"; then verdict FAIL hang "$JOB_ID instance ${iid:-none} not terminated"; return; fi
  verdict PASS hang "$JOB_ID TIMED_OUT/timed_out, $iid terminated"
}

t_eligibility() {
  if ! [[ "$PR" =~ ^[0-9]+$ && "$APPROVED" =~ ^[0-9a-f]{40}$ && "$OTHER" =~ ^[0-9a-f]{40}$ && "$AUTHOR" =~ ^[0-9]+$ ]] || [ "$APPROVED" = "$OTHER" ]; then
    verdict FAIL eligibility "needs --pr N --approved-sha SHA --other-sha SHA (different) --author-id N"; return
  fi
  local a b ra rb start_ms rej; start_ms=$(( $(date +%s) * 1000 ))
  inject_job eligibility --label elig-other --pr "$PR" --head-sha "$OTHER" --author-id "$AUTHOR"; a=$JOB_ID
  inject_job eligibility --label elig-approved --pr "$PR" --head-sha "$APPROVED" --author-id "$AUTHOR"; b=$JOB_ID
  { [ -n "$a" ] && [ -n "$b" ]; } || { verdict FAIL eligibility "inject failed"; return; }
  finish "$a" "$(tmo 600)"; ra="$(field .state) $(field .reason)"
  finish "$b" "$(tmo 600)"; rb="$(field .state) $(field .reason)"
  # A refused eligibility message writes no row; the dispatcher only logs the outcome (CONTRACT §2).
  if [ "$ra" = " " ] || [ "$rb" = " " ]; then
    rej=$(dispatcher_rejection "$start_ms")
    if [ -n "$rej" ]; then
      case "$rej" in
        rejected:not-configured) verdict FAIL eligibility "dispatcher $rej: no test person configured; set runner_test_person_ids = [$AUTHOR] in the quarantine tfvars and apply" ;;
        *) verdict FAIL eligibility "dispatcher $rej: --author-id $AUTHOR is not in runner_test_person_ids (quarantine tfvars)" ;;
      esac
      return
    fi
  fi
  if [ "$ra" = "FAILED not-eligible:below-entry-bar" ] && [ "$rb" = "DONE eligible:maintainer-approved-sha" ]; then
    verdict PASS eligibility "other-sha: $ra; approved-sha: $rb"
  else verdict FAIL eligibility "other-sha: '$ra' (want FAILED not-eligible:below-entry-bar); approved-sha: '$rb' (want DONE eligible:maintainer-approved-sha)"; fi
}

# dispatcher_rejection <start-ms> -> the first eligibility refusal the dispatcher logged since then, or nothing
dispatcher_rejection() {
  local r n
  for r in rejected:not-configured rejected:author-not-allowed; do
    n=$(awsj logs filter-log-events --log-group-name "$DISPATCHER_LOG_GROUP" --start-time "$1" --filter-pattern "\"$r\"" 2>/dev/null | jq '.events | length' 2>/dev/null)
    if [ "${n:-0}" -gt 0 ]; then printf '%s' "$r"; return; fi
  done
}

t_caps() {
  local n=$(( MAX_RUNNING_VMS + 1 )) i ids=() start_ms; start_ms=$(( $(date +%s) * 1000 ))
  for ((i = 1; i <= n; i++)); do inject_job ok --label "caps-$i" --fixture sleep; [ -n "$JOB_ID" ] && ids+=("$JOB_ID"); done
  [ ${#ids[@]} = "$n" ] || { verdict FAIL caps "inject failed"; return; }
  _running() {
    RUNNING=0; local id st
    for id in "${ids[@]}"; do st=$(get_row "$id" 2>/dev/null | jq -r '.state // "absent"'); [ "$st" = RUNNING ] && RUNNING=$((RUNNING + 1)); done
    [ "$RUNNING" -ge "$MAX_RUNNING_VMS" ]
  }
  poll_until "$(tmo 900)" _running || true
  sleep "$P4_POLL_SECONDS"; _running || true
  local hits
  hits=$(awsj logs filter-log-events --log-group-name "$DISPATCHER_LOG_GROUP" --start-time "$start_ms" --filter-pattern '"deferred:cap-running-vms"' | jq '.events | length')
  printf 'CAPS running=%s of %s, dispatcher deferred log events=%s\n' "$RUNNING" "$n" "${hits:-0}"
  if [ "$RUNNING" -le "$MAX_RUNNING_VMS" ] && [ "${hits:-0}" -gt 0 ]; then verdict PASS caps "$RUNNING of $n running, extra job deferred:cap-running-vms"
  else verdict FAIL caps "running=$RUNNING (cap $MAX_RUNNING_VMS), deferred events=${hits:-0}"; fi
  "$P4_DIR/cleanup.sh" || true
  printf 'NOTE caps: the deferred job retries after the cap frees; run cleanup.sh again in ~20 minutes\n'
}

for t in "${TESTS[@]}"; do
  printf '== test %s\n' "$t"
  case "$t" in single-put) t_single_put ;; *) "t_$t" ;; esac
done

fails=$(printf '%s' "$P4_RESULTS" | grep -c '^FAIL ' || true)
ran_required=1
for r in "${REQUIRED[@]}"; do printf '%s\n' "${TESTS[@]}" | grep -qxF "$r" || ran_required=0; done
printf 'evidence %s\n' "$EVID"
if [ "$fails" != 0 ]; then echo "PHASE4 NO-GO"; exit 1; fi
if [ "$ran_required" = 1 ]; then echo "PHASE4 GO"; else echo "PHASE4 SUBSET-PASS ${TESTS[*]}"; fi
exit 0
