#!/usr/bin/env bash
# Poll the jobs table until the row is terminal. Prints one line
#   state=<S> reason=<R> conclusion=<C> instance_id=<I> result_status=<RS> requeued=<B> market=<M>
# and the row JSON on stderr. Exit 0 terminal, 1 timeout.
#   wait-job.sh <job_id> [--timeout SECONDS]   (default 2400)
source "$(dirname "$0")/lib.sh"
need aws jq
id=${1:-}; shift || true
[ -n "$id" ] || die "usage: wait-job.sh <job_id> [--timeout s]"
limit=2400
if [ "${1:-}" = --timeout ]; then limit=$2; shift 2; fi
resolve_names
row=$(wait_row "$id" "$limit"); rc=$?
printf '%s\n' "$row" >&2
printf '%s' "$row" | jq -r '"state=\(.state // "none") reason=\(.reason // "-") conclusion=\(.conclusion // "-") instance_id=\(.instance_id // "-") result_status=\(.result.status // "-") requeued=\(.requeued // false) market=\(.market // "-")"'
exit $rc
