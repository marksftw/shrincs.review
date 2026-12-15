#!/bin/bash
# shrincs-first-boot <release-version> <release-sha256>
# API host first boot, run once by cloud-init runcmd (ADR 5070). Safe to re-run over SSM Run Command.
# Reads /etc/shrincs/boot.conf (written by cloud-init, non-secret):
#   proxy=<url>        egress proxy
#   target=<target>    one wait-egress.sh target per line (proxy:/direct: URL)
#   package=<n>=<v>    one pinned apt package per line
# Every step runs even when an earlier one failed (a failed API start must not leave the timers unstarted);
# the script exits 1 and prints a FAILED summary when any step failed, so cloud-init status shows an error.
set -u

CONF="${SHRINCS_BOOT_CONF:-/etc/shrincs/boot.conf}"
SBIN="${SHRINCS_SBIN:-/usr/local/sbin}"
VERSION="${1:-}"
SHA256="${2:-}"

log() {
  echo "shrincs-first-boot: $*" >&2
  command -v logger >/dev/null 2>&1 && logger -t shrincs-boot -- "first-boot: $*" 2>/dev/null
  return 0
}

PROXY=""
TARGETS=()
PKGS=()
if [ -f "$CONF" ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      proxy=*) PROXY="${line#proxy=}" ;;
      target=*) TARGETS+=("${line#target=}") ;;
      package=*) PKGS+=("${line#package=}") ;;
      "" | "#"*) ;;
      *) log "ignoring unknown line in $CONF: $line" ;;
    esac
  done < "$CONF"
else
  log "$CONF missing"
fi

FAILED=()
step() {
  local name="$1"
  shift
  log "step $name: start"
  if "$@"; then
    log "step $name: ok"
  else
    log "step $name: FAILED (exit $?)"
    FAILED+=("$name")
  fi
}

no_ssh() {
  systemctl disable --now ssh.socket ssh.service >/dev/null 2>&1 || true
  systemctl mask ssh.socket ssh.service >/dev/null 2>&1 || true
  "$SBIN/shrincs-check-no-ssh"
}

SSM_UNIT=snap.amazon-ssm-agent.amazon-ssm-agent.service
proxy_env() {
  systemctl daemon-reload || return 1
  # On a re-run over SSM Run Command the agent already has the proxy environment; restarting it would kill or orphan
  # the command running this script. Restart only when the agent doesn't have HTTPS_PROXY yet (first boot).
  if systemctl show -p Environment "$SSM_UNIT" 2>/dev/null | grep -q 'HTTPS_PROXY='; then
    echo "shrincs-first-boot: ssm agent already has the proxy environment; not restarting it" >&2
    return 0
  fi
  systemctl daemon-reexec && systemctl restart "$SSM_UNIT"
}

step disable-ssh no_ssh
if [ "${#TARGETS[@]}" -gt 0 ]; then
  step wait-egress "$SBIN/shrincs-wait-egress" --timeout "${SHRINCS_EGRESS_TIMEOUT:-600}" --proxy "$PROXY" "${TARGETS[@]}"
fi
step apt-packages "$SBIN/shrincs-ensure-packages" "${PKGS[@]}"
step proxy-environment proxy_env
step install-release "$SBIN/shrincs-install-release" "$VERSION" "$SHA256"

if [ "${#FAILED[@]}" -gt 0 ]; then
  log "FAILED steps: ${FAILED[*]} (journalctl -t shrincs-boot; /var/log/cloud-init-output.log)"
  exit 1
fi
log "first boot complete (release $VERSION)"
