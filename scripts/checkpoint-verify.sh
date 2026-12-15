#!/usr/bin/env bash
# Verify a commit in a fresh clone: scripts/checkpoint-verify.sh <commit>
set -euo pipefail
commit="${1:-HEAD}"
repo="$(cd "$(dirname "$0")/.." && pwd)"
sha="$(git -C "$repo" rev-parse "$commit")"
dir="$(mktemp -d /tmp/shrincs-ckpt-XXXXXX)"
git clone -q "$repo" "$dir/repo"
git -C "$dir/repo" checkout -q "$sha"
( cd "$dir/repo" && bash scripts/check-all.sh ) 2>&1 | tee "$dir/check.log" | tail -40
echo "verified $sha in $dir"
