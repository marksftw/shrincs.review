#!/usr/bin/env bash
# =====================================================================================================
#  OPERATOR-ONLY FALLBACK. THIS SKIPS ATTESTATION VERIFICATION.
# =====================================================================================================
# The normal path is: site.yml builds and attests site.tgz -> `site-current` release -> the site-deployer
# Lambda verifies the attestation and syncs S3 (03 §2.3 A, T-25, ADRs 5050/5051). Use this script only while
# that path can't run yet (for example the bot App is not installed, so broker-deployer has no token), from
# the admin box, by hand, with your own AWS session. Nothing here is run by CI or by any Lambda.
#
# What it does: builds the site from YOUR CHECKOUT with SITE_ORIGIN, uploads every file under
# s3://<bucket>/<prefix> with the same Content-Type and Cache-Control rules as site-deployer (non-HTML first,
# HTML last), deletes stale keys under the prefix (never `<prefix>_deploy/`, never outside the prefix, so `data/`
# is untouched), then creates a CloudFront invalidation for `/*`.
#
# What it does NOT do: verify provenance, check that the commit is ahead of what is deployed, or update
# `<prefix>_deploy/state.json`. The next site-deployer run deploys `site-current` over this if it is newer.
#
# Usage:
#   scripts/site/deploy-manual.sh --bucket <bucket> --distribution <id> --origin https://staging.shrincs.review \
#     [--prefix site/] [--dist <dir> --no-build] [--jobs 8] [--dry-run] [--yes]
# Env: CONTENT_REPO / PLATFORM_REPO (default shrincsnet/shrincs.review), API_SNAPSHOT (optional), AWS_* as usual.
set -euo pipefail

die() { echo "deploy-manual: $*" >&2; exit 2; }
usage() { sed -n '2,23p' "$0" | sed 's/^# \{0,1\}//'; exit "${1:-0}"; }

BUCKET="" DIST_ID="" ORIGIN="" PREFIX="site/" DIST="" BUILD=1 JOBS=8 DRY=0 YES=0
while [ $# -gt 0 ]; do
  case "$1" in
    --bucket) BUCKET="${2:-}"; shift 2 ;;
    --distribution) DIST_ID="${2:-}"; shift 2 ;;
    --origin) ORIGIN="${2:-}"; shift 2 ;;
    --prefix) PREFIX="${2:-}"; shift 2 ;;
    --dist) DIST="${2:-}"; shift 2 ;;
    --no-build) BUILD=0; shift ;;
    --jobs) JOBS="${2:-}"; shift 2 ;;
    --dry-run) DRY=1; shift ;;
    --yes) YES=1; shift ;;
    -h|--help) usage 0 ;;
    *) die "unknown argument $1 (see --help)" ;;
  esac
done

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
[ -n "$BUCKET" ] || die "--bucket is required"
[ -n "$DIST_ID" ] || die "--distribution is required"
[[ "$BUCKET" =~ ^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$ ]] || die "bad bucket name"
[[ "$DIST_ID" =~ ^[A-Z0-9]{1,32}$ ]] || die "bad distribution id"
[[ "$PREFIX" =~ ^[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*/$ ]] || die "--prefix must be a relative key prefix ending in /"
case "/$PREFIX" in */../*|*/./*) die "--prefix may not contain . or .." ;; esac
case "$PREFIX" in data/*) die "--prefix may not be inside data/" ;; esac
[[ "$JOBS" =~ ^[0-9]+$ ]] && [ "$JOBS" -ge 1 ] || die "--jobs must be a positive integer"
if [ "$BUILD" = 1 ]; then
  [[ "$ORIGIN" =~ ^https://[a-z0-9.-]+$ ]] || die "--origin must be an https origin such as https://staging.shrincs.review"
fi
command -v aws > /dev/null || die "aws cli not found"

cat >&2 <<EOF
=====================================================================
 OPERATOR-ONLY FALLBACK: NO ATTESTATION, NO ANCESTRY CHECK.
 Source:  $(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo unknown) $( [ -n "$(git -C "$ROOT" status --porcelain 2>/dev/null)" ] && echo "(DIRTY working tree)")
 Target:  s3://$BUCKET/$PREFIX   CloudFront $DIST_ID
=====================================================================
EOF
if [ "$YES" != 1 ] && [ "$DRY" != 1 ]; then
  read -r -p "Type 'deploy without attestation' to continue: " answer
  [ "$answer" = "deploy without attestation" ] || die "aborted"
fi

# 1. Build.
if [ "$BUILD" = 1 ]; then
  echo "== build (SITE_ORIGIN=$ORIGIN)" >&2
  ( cd "$ROOT" && SITE_ORIGIN="$ORIGIN" CONTENT_REPO="${CONTENT_REPO:-shrincsnet/shrincs.review}" PLATFORM_REPO="${PLATFORM_REPO:-shrincsnet/shrincs.review}" bun run build )
  DIST="$ROOT/site/dist"
fi
[ -n "$DIST" ] && [ -d "$DIST" ] || die "no build output (use --dist <dir> with --no-build)"
DIST="$(cd "$DIST" && pwd)"
[ -f "$DIST/index.html" ] || die "$DIST has no index.html"
[ ! -e "$DIST/_deploy" ] || die "$DIST contains _deploy/, which is reserved for the deployer"
if find "$DIST" ! -type f ! -type d | grep -q .; then die "$DIST contains links or special files"; fi

# 2. Upload. Same rules as infra/lambdas/site-deployer/handler.ts (contentType, cacheControl).
content_type() {
  local ext="${1##*.}"
  [ "$ext" = "$1" ] && ext=""
  case "${ext,,}" in
    html|htm) echo "text/html; charset=utf-8" ;;
    css) echo "text/css; charset=utf-8" ;;
    js|mjs) echo "text/javascript; charset=utf-8" ;;
    json|map) echo "application/json" ;;
    txt) echo "text/plain; charset=utf-8" ;;
    xml) echo "application/xml" ;;
    svg) echo "image/svg+xml" ;;
    png) echo "image/png" ;;
    jpg|jpeg) echo "image/jpeg" ;;
    gif) echo "image/gif" ;;
    webp) echo "image/webp" ;;
    avif) echo "image/avif" ;;
    ico) echo "image/x-icon" ;;
    woff) echo "font/woff" ;;
    woff2) echo "font/woff2" ;;
    webmanifest) echo "application/manifest+json" ;;
    pdf) echo "application/pdf" ;;
    minisig|pub) echo "text/plain; charset=utf-8" ;;
    *) echo "application/octet-stream" ;;
  esac
}
cache_control() {
  case "$1" in
    *.html|*.htm|*.HTML|*.HTM) echo "public, max-age=60, must-revalidate" ;;
    _astro/*) echo "public, max-age=31536000, immutable" ;;
    *) echo "public, max-age=300" ;;
  esac
}
upload() {
  local rel="$1"
  local cmd=(aws s3 cp "$DIST/$rel" "s3://$BUCKET/$PREFIX$rel" --only-show-errors --content-type "$(content_type "$rel")" --cache-control "$(cache_control "$rel")")
  if [ "$DRY" = 1 ]; then echo "DRY ${cmd[*]}"; else "${cmd[@]}"; fi
}
export -f content_type cache_control upload
export DIST BUCKET PREFIX DRY

files="$(mktemp)"; trap 'rm -f "$files" "$files".*' EXIT
( cd "$DIST" && find . -type f -print | sed 's|^\./||' | LC_ALL=C sort ) > "$files"
grep -viE '\.html?$' "$files" > "$files.assets" || true
grep -iE '\.html?$' "$files" > "$files.html" || true
echo "== upload $(wc -l < "$files.assets") assets, then $(wc -l < "$files.html") HTML files" >&2
tr '\n' '\0' < "$files.assets" | xargs -0 -r -P "$JOBS" -n 1 bash -c 'upload "$0"'
tr '\n' '\0' < "$files.html" | xargs -0 -r -P "$JOBS" -n 1 bash -c 'upload "$0"'

# 3. Delete stale keys under the prefix (never _deploy/, never outside the prefix).
echo "== delete stale objects under s3://$BUCKET/$PREFIX" >&2
aws s3api list-objects-v2 --bucket "$BUCKET" --prefix "$PREFIX" --query 'Contents[].Key' --output text \
  | tr '\t' '\n' | grep -v '^None$' | grep -v '^$' > "$files.remote" || true
while IFS= read -r key; do
  case "$key" in "$PREFIX"*) ;; *) continue ;; esac
  rel="${key#"$PREFIX"}"
  case "$rel" in _deploy/*) continue ;; esac
  if ! grep -qxF -- "$rel" "$files"; then
    if [ "$DRY" = 1 ]; then echo "DRY aws s3 rm s3://$BUCKET/$key"; else aws s3 rm "s3://$BUCKET/$key" --only-show-errors; fi
  fi
done < "$files.remote"

# 4. Invalidate.
echo "== invalidate /*" >&2
inv=(aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*")
if [ "$DRY" = 1 ]; then echo "DRY ${inv[*]}"; else "${inv[@]}" > /dev/null; fi
echo "deploy-manual: done (record this manual deploy in the ops log; it bypassed attestation)" >&2
