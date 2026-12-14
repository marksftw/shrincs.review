#!/usr/bin/env bash
# Merge a branch with the required trailers: scripts/merge-branch.sh <branch> [message]
set -euo pipefail
b="$1"; m="${2:-Merge $1}"
git merge --no-ff --no-commit "$b" || { echo "CONFLICTS:"; git diff --name-only --diff-filter=U; exit 1; }
git commit -q -s -m "$m

Agent: claude-code/claude-opus-5-5
Task: none"
