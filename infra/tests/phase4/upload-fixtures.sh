#!/usr/bin/env bash
# Upload the fixtures listed in FIXTURES_DIR/fixtures.txt to s3://<staging>/test-fixtures/<sha256>.tar.gz
# (the key the dispatcher streams test inputs from, CONTRACT §2). Re-verifies each sha256 before upload.
#   upload-fixtures.sh [name...]     (default: every fixture in fixtures.txt)
source "$(dirname "$0")/lib.sh"
need aws jq sha256sum
resolve_names
list="$FIXTURES_DIR/fixtures.txt"
[ -r "$list" ] || die "no $list: run make-fixtures.sh first"
rc=0
while read -r name sha bytes; do
  if [ $# -gt 0 ] && ! printf '%s\n' "$@" | grep -qxF "$name"; then continue; fi
  f="$FIXTURES_DIR/$name.tar.gz"
  got=$(sha256sum "$f" | cut -d' ' -f1)
  if [ "$got" != "$sha" ]; then printf 'FAIL upload %s sha256 mismatch (%s != %s)\n' "$name" "$got" "$sha"; rc=1; continue; fi
  key="test-fixtures/$sha.tar.gz"
  if awsj s3api put-object --bucket "$STAGING_BUCKET" --key "$key" --body "$f" --content-type application/gzip \
       --checksum-algorithm SHA256 --metadata "fixture=$name" >/dev/null; then
    printf 'uploaded %s s3://%s/%s %s bytes\n' "$name" "$STAGING_BUCKET" "$key" "$bytes"
  else
    printf 'FAIL upload %s\n' "$name"; rc=1
  fi
done < "$list"
exit $rc
