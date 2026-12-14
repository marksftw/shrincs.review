#!/bin/bash
# check-no-ssh.sh: PASS when nothing listens on TCP port 22 and both ssh.socket and ssh.service are masked
# (Ubuntu 24.04 socket-activates sshd through ssh.socket). Phase-exit evidence on the API host and the egress
# proxy, over SSM (03 §2.3 A "no port 22"; ADR 5071). Exit 0 = PASS, 1 = FAIL.
set -u
FAIL=0
listeners="$(ss -Hltn 'sport = :22' 2>/dev/null)"
if [ -n "$listeners" ]; then
  echo "FAIL tcp/22 listener present:"
  echo "$listeners"
  FAIL=1
else
  echo "PASS no tcp/22 listener (ss -Hltn 'sport = :22' is empty)"
fi
if command -v systemctl >/dev/null 2>&1; then
  for u in ssh.socket ssh.service; do
    state="$(systemctl is-enabled "$u" 2>/dev/null || true)"
    case "$state" in
      masked | masked-runtime | not-found | "") echo "PASS $u ${state:-not installed}" ;;
      *) echo "FAIL $u is $state (want masked)"; FAIL=1 ;;
    esac
  done
fi
exit $FAIL
