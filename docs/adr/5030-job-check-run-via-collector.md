# 5030 — Who creates the `in_progress` job check run

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 B (Lifetime & Spot recovery, Logs), §2.3 D step 4 ("dispatcher ... creates an `in_progress` check run via the broker"), §2.3 D item 3 (broker scopes: `broker-dispatcher` → `contents:read`, `broker-collector` → `checks:write`); owner decision: dispatcher scope stays `contents:read`, the reaper calls the result-collector, never a broker

## Context
Step 4 asks the dispatcher to open an `in_progress` check run, but its broker has `contents:read` only, and
each broker allows exactly one caller. Only `broker-collector` can write checks.

## Options considered
1. Widen `broker-dispatcher` to `checks:write` (rejected by the owner decision).
2. Let the dispatcher invoke `broker-collector` (second caller for one broker; breaks the one-caller rule).
3. The dispatcher writes the job row (state `RUNNING`, instance ID) and then invokes `result-collector`
   asynchronously with `{type: "job-started", instance_id}`. The collector reads every field from the DynamoDB
   row (never from the event), creates the `in_progress` check run through `broker-collector` and stores
   `check_run_id` on the row with a conditional write.
4. A DynamoDB stream on `jobs` → collector (more infra, same effect).

## Decision
Option 3. The reaper re-sends `job-started` for any `RUNNING` row without `check_run_id` older than 2 minutes, so
a lost async invoke still produces the check. If a result arrives before the check exists, the collector creates
it directly as `completed`. A Spot re-run (attempt 2) copies the parent's `check_run_id` and the collector
updates that run instead of opening a second one. Check-run name: `shrincs-job/<job_type>` (informational, never
a required check; `shrincs-gate` stays the only required check, 01 §5.9). `external_id` = job ID.

## Consequences
- The dispatcher role needs `lambda:InvokeFunction` on `result-collector` (HCL change, not in this package).
- `result-collector` accepts three inputs: the S3 object-created event, `job-started`, and
  `{instance_id, outcome: timed_out|failure|cancelled, reason}` from the reaper/dispatcher. Only `instance_id`
  and an enumerated `reason` are read from the invoke payload.
