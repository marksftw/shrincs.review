#!/usr/bin/env bash
# Print the host agent's console events (CONTRACT §6): the JSON of every `SHRINCS-AGENT ` line from
# `aws ec2 get-console-output --latest`.   console.sh <instance-id>
source "$(dirname "$0")/lib.sh"
need aws jq
[[ "${1:-}" =~ ^i-[0-9a-f]{8,17}$ ]] || die "usage: console.sh <instance-id>"
console_lines "$1"
