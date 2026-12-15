#!/bin/bash
# Container entrypoint for harness-untrusted jobs (CONTRACT.md §6.6). Runs INSIDE the --network none, read-only,
# cap-drop ALL container as uid 1000; installed at /opt/shrincs/harness/run-harness.sh, mounted at /harness.
#
#   /input/input.tar.gz  raw PR tarball (read-only)       /input/job.json  validated job file (read-only)
#   /work                bounded ext4 work volume (rw)     /tmp             noexec tmpfs
#
# Exit: 0 every run.sh passed, 1 any failed (or an evidence dir was refused), 3 unpack failed, 4 bad job file,
#       5 nothing ran (evidence_dirs non-empty, none refused, but no dir had a run.sh).
# Everything printed here is untrusted log text; the result-collector sanitises it.
#
# SHRINCS_HARNESS_INPUT / SHRINCS_HARNESS_WORK exist for the local tests only (infra/tests/runner-agent.test.ts);
# the agent never sets them, so in a job they are always the contract paths.
set -u
umask 022

INPUT=${SHRINCS_HARNESS_INPUT:-/input}
WORK=${SHRINCS_HARNESS_WORK:-/work}
SRC=$WORK/src
export HOME=/tmp TMPDIR=/tmp LC_ALL=C.UTF-8

# 1. Job file: the evidence dirs, re-validated (python3 -I: no site, no cwd on sys.path, no PYTHON* env).
DIRS_FILE=$(mktemp) || exit 4
if ! python3 -I - "$INPUT/job.json" >"$DIRS_FILE" <<'PY'
import json, re, sys
try:
    with open(sys.argv[1], "rb") as f:
        raw = f.read(65537)
    if len(raw) > 65536:
        sys.exit(4)
    job = json.loads(raw.decode("utf-8"))
    dirs = job["evidence_dirs"]
    ok = isinstance(dirs, list) and len(dirs) <= 50 and all(
        isinstance(d, str) and re.fullmatch(r"findings/FND-[0-9]{1,9}/evidence", d) for d in dirs)
    if not ok or job.get("schema") != "shrincs-job-1":
        sys.exit(4)
    for d in dirs:
        print(d)
except Exception:
    sys.exit(4)
PY
then
  echo "shrincs-harness: bad job file"
  rm -f -- "$DIRS_FILE"
  exit 4
fi
# Load the list before any contributor code runs (a run.sh could rewrite files under /tmp).
mapfile -t EVIDENCE_DIRS <"$DIRS_FILE"
rm -f -- "$DIRS_FILE"

# 2. Unpack inside the container only, onto the bounded work volume.
if ! mkdir -p -- "$SRC"; then
  echo "shrincs-harness: cannot create $SRC"
  exit 3
fi
echo "shrincs-harness: unpacking input"
if ! tar -xzf "$INPUT/input.tar.gz" -C "$SRC" --strip-components=1 --no-same-owner --no-same-permissions 2>&1; then
  echo "shrincs-harness: unpack failed"
  exit 3
fi
SRC_REAL=$(realpath -e -- "$SRC") || exit 3

# 3. run.sh per evidence dir, each in its own delimited section.
FAILED=0
RAN=0
for d in "${EVIDENCE_DIRS[@]}"; do
  [ -n "$d" ] || continue
  echo "===== shrincs-harness: begin $d ====="
  if [ ! -e "$SRC/$d" ] && [ ! -L "$SRC/$d" ]; then
    echo "===== shrincs-harness: end $d result=skip (no such dir) ====="
    continue
  fi
  real=$(realpath -e -- "$SRC/$d" 2>/dev/null) || real=""
  case "$real" in
    "$SRC_REAL"/*) ;;
    *)
      echo "===== shrincs-harness: end $d result=refused (path escapes the source tree) ====="
      FAILED=1
      continue
      ;;
  esac
  if [ ! -d "$real" ]; then
    echo "===== shrincs-harness: end $d result=refused (not a directory) ====="
    FAILED=1
    continue
  fi
  if [ ! -e "$real/run.sh" ] && [ ! -L "$real/run.sh" ]; then
    echo "===== shrincs-harness: end $d result=skip (no run.sh) ====="
    continue
  fi
  script=$(realpath -e -- "$real/run.sh" 2>/dev/null) || script=""
  case "$script" in
    "$SRC_REAL"/*) ;;
    *)
      echo "===== shrincs-harness: end $d result=refused (run.sh escapes the source tree) ====="
      FAILED=1
      continue
      ;;
  esac
  RAN=$((RAN + 1))
  (cd -- "$real" && exec sh run.sh) </dev/null 2>&1
  rc=$?
  if [ "$rc" -eq 0 ]; then
    echo "===== shrincs-harness: end $d result=pass exit=0 ====="
  else
    echo "===== shrincs-harness: end $d result=fail exit=$rc ====="
    FAILED=1
  fi
done

echo "shrincs-harness: ran=$RAN failed=$FAILED"
# A non-empty list where nothing ran is not a pass: the job proved nothing (status error, CONTRACT §6.6).
if [ "$FAILED" = 0 ] && [ "$RAN" = 0 ] && [ "${#EVIDENCE_DIRS[@]}" -gt 0 ]; then
  echo "shrincs-harness: nothing ran (no evidence dir had a run.sh)"
  exit 5
fi
exit "$FAILED"
