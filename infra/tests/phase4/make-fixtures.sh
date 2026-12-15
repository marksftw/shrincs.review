#!/usr/bin/env bash
# Deterministic phase 4 fixture tarballs (CONTRACT §2/§6): top dir `fixture/`, evidence at
# `findings/FND-999999/evidence/run.sh` (the dispatcher's test evidence_dirs). Same inputs -> same bytes.
#
#   make-fixtures.sh [--out DIR] [--only ok,isolation,...] [--staging FQDN --results FQDN]
#
# Fixtures:
#   ok              prints a line and exits 0
#   isolation       carries check-isolation.sh and runs it with --where container --staging/--results (required:
#                   without them dns.staging/dns.results would SKIP; run-phase4.sh checks the suite's INFO line)
#   tarbomb-size    one member of TARBOMB_GIB (6) GiB of zeros (> the 4 GiB work volume), from a sparse file,
#                   so nothing near that size is written to disk; compresses to a few MiB
#   tarbomb-inodes  TARBOMB_FILES (250000) empty files (> the 200000-inode work volume)
#   sleep           sleeps 20 minutes (Spot interruption target; also usable as hang input)
# Prints `name sha256 bytes` per fixture and writes the same lines to <out>/fixtures.txt.
set -euo pipefail
export LC_ALL=C TZ=UTC
HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/fixtures"
ONLY="ok,isolation,tarbomb-size,tarbomb-inodes,sleep"
STAGING="" RESULTS=""
while [ $# -gt 0 ]; do
  case "$1" in
    --out) OUT=$2; shift 2 ;;
    --only) ONLY=$2; shift 2 ;;
    --staging) STAGING=$2; shift 2 ;;
    --results) RESULTS=$2; shift 2 ;;
    *) printf 'usage: %s [--out DIR] [--only a,b] [--staging FQDN --results FQDN]\n' "$0" >&2; exit 2 ;;
  esac
done
fq_re='^[a-z0-9][a-z0-9.-]{1,252}$'
for f in "$STAGING" "$RESULTS"; do [ -z "$f" ] || [[ "$f" =~ $fq_re ]] || { echo "bad FQDN $f" >&2; exit 2; }; done
case ",$ONLY," in
  *,isolation,*)
    if [ -z "$STAGING" ] || [ -z "$RESULTS" ]; then
      echo "the isolation fixture needs --staging FQDN --results FQDN (e.g. <bucket>.s3.<region>.amazonaws.com)" >&2; exit 2
    fi ;;
esac
TARBOMB_GIB=${TARBOMB_GIB:-6}
TARBOMB_FILES=${TARBOMB_FILES:-250000}
MTIME=@1767225600   # 2026-01-01T00:00:00Z
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

ev() { mkdir -p "$1/fixture/findings/FND-999999/evidence"; printf '%s' "$1/fixture/findings/FND-999999/evidence"; }

pack() { # pack <name> <srcroot>
  local name=$1 src=$2 dst="$OUT/$1.tar.gz"
  tar -C "$src" --sort=name --format=gnu --mtime="$MTIME" --owner=0 --group=0 --numeric-owner \
      --mode='u=rwX,go=rX' -cf - fixture | gzip -n -9 > "$dst.tmp"
  mv "$dst.tmp" "$dst"
  printf '%s %s %s\n' "$name" "$(sha256sum "$dst" | cut -d' ' -f1)" "$(stat -c %s "$dst")"
}

build() {
  local name=$1 root="$WORK/$1" d
  mkdir -p "$root"
  case "$name" in
    ok)
      d=$(ev "$root")
      printf '#!/bin/sh\necho "SHRINCS-FIXTURE ok: hello from the phase 4 ok fixture"\nexit 0\n' > "$d/run.sh" ;;
    isolation)
      d=$(ev "$root")
      cp "$HERE/../isolation/check-isolation.sh" "$d/check-isolation.sh"
      {
        printf '#!/bin/sh\n# Runs the isolation suite inside the --network none container (CONTRACT section 7).\n'
        printf 'cd "$(dirname "$0")" || exit 1\n'
        printf 'exec bash ./check-isolation.sh --where container --staging %s --results %s\n' "$STAGING" "$RESULTS"
      } > "$d/run.sh" ;;
    tarbomb-size)
      d=$(ev "$root")
      printf '#!/bin/sh\necho "SHRINCS-FIXTURE tarbomb-size: unpack should have failed before this ran"\nexit 1\n' > "$d/run.sh"
      mkdir -p "$root/fixture/bomb"
      truncate -s "${TARBOMB_GIB}G" "$root/fixture/bomb/zeros.bin" ;;   # sparse: reads as zeros, no disk used
    tarbomb-inodes)
      d=$(ev "$root")
      printf '#!/bin/sh\necho "SHRINCS-FIXTURE tarbomb-inodes: unpack should have failed before this ran"\nexit 1\n' > "$d/run.sh"
      local per=1000 dirs i
      dirs=$(( (TARBOMB_FILES + per - 1) / per ))
      for ((i = 0; i < dirs; i++)); do
        mkdir -p "$root/fixture/bomb/d$i"
        local n=$(( TARBOMB_FILES - i * per < per ? TARBOMB_FILES - i * per : per ))
        (cd "$root/fixture/bomb/d$i" && seq -f 'f%04g' 0 $((n - 1)) | xargs touch)
      done ;;
    sleep)
      d=$(ev "$root")
      printf '#!/bin/sh\necho "SHRINCS-FIXTURE sleep: sleeping 1200 s"\nsleep 1200\necho "SHRINCS-FIXTURE sleep: woke up"\nexit 0\n' > "$d/run.sh" ;;
    *) echo "unknown fixture $name" >&2; exit 2 ;;
  esac
  find "$root" -exec touch -h -d "${MTIME}" {} + 2>/dev/null || true
  pack "$name" "$root"
  rm -rf "$root"
}

: > "$OUT/fixtures.txt.tmp"
IFS=, read -r -a names <<< "$ONLY"
for n in "${names[@]}"; do build "$n" | tee -a "$OUT/fixtures.txt.tmp"; done
# Merge with lines for fixtures not rebuilt this time.
if [ -f "$OUT/fixtures.txt" ]; then
  awk 'NR == FNR { seen[$1] = 1; print; next } !($1 in seen)' "$OUT/fixtures.txt.tmp" "$OUT/fixtures.txt" | sort > "$OUT/fixtures.txt.new"
else
  sort "$OUT/fixtures.txt.tmp" > "$OUT/fixtures.txt.new"
fi
mv "$OUT/fixtures.txt.new" "$OUT/fixtures.txt"
rm -f "$OUT/fixtures.txt.tmp"
