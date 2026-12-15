#!/bin/bash
# wait-egress.sh [--timeout SECONDS] [--interval SECONDS] [--proxy URL] TARGET...
# First-boot readiness gate for the API host (ADR 5070). Exits 0 only when EVERY target gave a real, allowed
# answer in the same round; exits 1 after the overall timeout (default 600 s) and names the targets still failing.
#
# TARGET forms:
#   proxy:http://host/path   plain HTTP through the proxy (apt). Ready = 2xx/3xx. Squid's own 403 (allow-list not
#                            loaded, or denied), 407 and any 5xx (squid 502/503 when upstream fails) = NOT ready.
#   proxy:https://host/path  CONNECT through the proxy. Ready = CONNECT answered 200 AND the origin itself answered
#                            1xx-4xx over TLS (an AWS endpoint answers 4xx to an unsigned GET; that is fine).
#                            CONNECT 403/407/5xx, refused, or origin 5xx = NOT ready.
#   direct:https://host/path No proxy (the S3 gateway endpoint). Ready = any 1xx-4xx answer (S3 answers 403 to an
#                            anonymous request: reachable). Refused/timeout/5xx = NOT ready.
# Never prints credentials (there are none here). Logs one line per failing target per round, to stderr and to the
# journal (tag shrincs-boot) when logger exists.
set -u

TIMEOUT=600
INTERVAL=5
PROXY=""
TARGETS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --timeout) TIMEOUT="$2"; shift 2 ;;
    --interval) INTERVAL="$2"; shift 2 ;;
    --proxy) PROXY="$2"; shift 2 ;;
    proxy:http://* | proxy:https://* | direct:http://* | direct:https://*) TARGETS+=("$1"); shift ;;
    *) echo "wait-egress: bad argument: $1" >&2; exit 2 ;;
  esac
done
[[ "$TIMEOUT" =~ ^[0-9]+$ && "$INTERVAL" =~ ^[0-9]+$ ]] || { echo "wait-egress: --timeout/--interval must be seconds" >&2; exit 2; }
[ "${#TARGETS[@]}" -gt 0 ] || { echo "wait-egress: no targets" >&2; exit 2; }

log() {
  echo "wait-egress: $*" >&2
  command -v logger >/dev/null 2>&1 && logger -t shrincs-boot -- "wait-egress: $*" 2>/dev/null
  return 0
}

# check TARGET -> 0 when ready; sets REASON otherwise.
check() {
  local kind="${1%%:*}" url="${1#*:}" out rc connect code
  local args=(-sS -o /dev/null --max-time 10 -w '%{http_connect} %{http_code}')
  if [ "$kind" = proxy ]; then
    [ -n "$PROXY" ] || { REASON="no --proxy given"; return 1; }
    args+=(--proxy "$PROXY" --noproxy '')
  else
    args+=(--noproxy '*')
  fi
  out="$(env -u HTTPS_PROXY -u https_proxy -u HTTP_PROXY -u http_proxy -u ALL_PROXY -u all_proxy curl "${args[@]}" "$url" 2>/dev/null)"
  rc=$?
  connect="${out%% *}"
  code="${out##* }"
  case "$kind:$url" in
    proxy:https://*)
      if [ "$connect" != 200 ]; then REASON="CONNECT answered ${connect:-000} (curl exit $rc)"; return 1; fi
      [[ "$code" =~ ^[1-4][0-9][0-9]$ ]] || { REASON="origin answered ${code:-000} through the tunnel (curl exit $rc)"; return 1; }
      ;;
    proxy:http://*)
      [[ "$code" =~ ^[23][0-9][0-9]$ ]] || { REASON="proxy answered ${code:-000} (curl exit $rc)"; return 1; }
      ;;
    *)
      [[ "$code" =~ ^[1-4][0-9][0-9]$ ]] || { REASON="answered ${code:-000} (curl exit $rc)"; return 1; }
      ;;
  esac
  return 0
}

start=$SECONDS
round=0
while :; do
  round=$((round + 1))
  failing=()
  for t in "${TARGETS[@]}"; do
    REASON=""
    if ! check "$t"; then
      failing+=("$t")
      log "round $round: not ready: $t: $REASON"
    fi
  done
  if [ "${#failing[@]}" -eq 0 ]; then
    log "egress ready after $((SECONDS - start))s (${#TARGETS[@]} targets, round $round)"
    exit 0
  fi
  if [ $((SECONDS - start + INTERVAL)) -ge "$TIMEOUT" ]; then
    log "FATAL: egress not ready after ${TIMEOUT}s; still failing: ${failing[*]}"
    exit 1
  fi
  sleep "$INTERVAL"
done
