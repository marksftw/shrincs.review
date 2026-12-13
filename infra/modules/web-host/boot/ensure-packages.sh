#!/bin/bash
# ensure-packages.sh [--attempts N] [--interval SECONDS] NAME=VERSION...
# Verifies that every pinned apt package is installed at exactly its version; installs the missing ones with
# retries (apt-get update + install). cloud-init's `packages:` does the first try; this is the check that makes a
# partial `apt-get update` (for example the proxy answering 403 for noble-updates) fail loudly instead of silently
# leaving sqlite3/zstd out (ADR 5070). Exit 0 = all pinned versions installed; exit 1 = still missing (logged).
set -u

ATTEMPTS=5
INTERVAL=20
PKGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --attempts) ATTEMPTS="$2"; shift 2 ;;
    --interval) INTERVAL="$2"; shift 2 ;;
    *=*) PKGS+=("$1"); shift ;;
    *) echo "ensure-packages: bad argument: $1" >&2; exit 2 ;;
  esac
done
[ "${#PKGS[@]}" -gt 0 ] || exit 0

log() {
  echo "ensure-packages: $*" >&2
  command -v logger >/dev/null 2>&1 && logger -t shrincs-boot -- "ensure-packages: $*" 2>/dev/null
  return 0
}

missing() {
  local p name want have
  MISSING=()
  for p in "${PKGS[@]}"; do
    name="${p%%=*}"
    want="${p#*=}"
    have="$(dpkg-query -W -f='${db:Status-Status} ${Version}' "$name" 2>/dev/null || true)"
    [ "$have" = "installed $want" ] || MISSING+=("$p")
  done
  [ "${#MISSING[@]}" -gt 0 ]
}

export DEBIAN_FRONTEND=noninteractive
for n in $(seq 1 "$ATTEMPTS"); do
  if ! missing; then
    log "pinned packages installed: ${PKGS[*]}"
    exit 0
  fi
  log "attempt $n/$ATTEMPTS: missing or wrong version: ${MISSING[*]}"
  apt-get -o DPkg::Lock::Timeout=300 update -q || log "apt-get update reported errors (some indexes may be missing)"
  apt-get -o DPkg::Lock::Timeout=300 install -y -q --no-install-recommends "${MISSING[@]}" || log "apt-get install failed"
  [ "$n" -lt "$ATTEMPTS" ] && missing && sleep "$INTERVAL"
done
if missing; then
  log "FATAL: pinned packages still missing after $ATTEMPTS attempts: ${MISSING[*]}"
  exit 1
fi
log "pinned packages installed: ${PKGS[*]}"
exit 0
