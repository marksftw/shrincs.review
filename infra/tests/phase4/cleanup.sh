#!/usr/bin/env bash
# Terminate every instance tagged shrincs:test=true that is still alive (pending/running/stopping/stopped).
#   cleanup.sh [--dry-run]
source "$(dirname "$0")/lib.sh"
need aws jq
ids=$(awsj ec2 describe-instances --filters Name=tag:shrincs:test,Values=true Name=instance-state-name,Values=pending,running,stopping,stopped \
  | jq -r '[.Reservations[].Instances[].InstanceId] | join(" ")')
if [ -z "$ids" ]; then echo "cleanup: no live test instances"; exit 0; fi
echo "cleanup: live test instances: $ids"
[ "${1:-}" = --dry-run ] && exit 0
# shellcheck disable=SC2086 # one argument per instance id
awsj ec2 terminate-instances --instance-ids $ids | jq -r '.TerminatingInstances[] | "terminated \(.InstanceId) \(.PreviousState.Name) -> \(.CurrentState.Name)"'
