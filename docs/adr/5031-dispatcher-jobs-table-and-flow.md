# 5031 — Dispatcher flow, `jobs` table layout, debounce and caps

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 B (Who may trigger a job, Inputs, Concurrency and cost caps, Lifetime & Spot recovery), T-10, T-11; 01 REQ-583, REQ-585; owner decision: 5 jobs per identity per UTC day

## Context
03 fixes the caps, the debounce, the tarball path and the table name, but not the table layout, how the
debounce works with SQS, how the tarball key (which needs the instance ID) relates to launch order, or what
"touched paths need the job type" means per type.

## Decision
- **Table** (`jobs`, hash key `job_id`, TTL `expires_at` = 30 days): job rows (`kind=job`), pointer rows
  `instance#<instance-id>` → job ID, and `latest#<pr>` rows holding the newest head SHA seen. No GSI is needed;
  the caps scan job rows (the table stays small because of TTL).
- **State machine** QUEUED→RUNNING→DONE/FAILED/TIMED_OUT/CANCELLED; every transition is a conditional write on
  the source states (`infra/lambdas/dispatcher/jobs.ts`). Only the collector moves RUNNING→DONE/FAILED/TIMED_OUT;
  the dispatcher moves jobs to CANCELLED (superseded) and the reaper to FAILED + `requeued` (Spot).
- **Job ID** `<type>-<pr>-<head_sha>` (attempt 2: `-a2`). It is also the `/internal/quotas/consume` `job_id`, so
  retries never consume twice. The quota route also reports `maintainer-approved-sha`, so the dispatcher makes no
  separate approval call. A quota denial records no job row.
- **Debounce**: on arrival the dispatcher writes `latest#<pr>` and re-sends the event to the jobs queue with
  `DelaySeconds = PUSH_DEBOUNCE_SECONDS` (120). The delayed copy is dropped if `latest#<pr>` has moved on;
  otherwise it cancels older QUEUED/RUNNING jobs of the PR (TerminateInstances, IAM-conditioned on
  `shrincs:role=job`) and launches. Cap-full events are re-sent with a 300 s delay, at most 24 times, then dropped
  and logged. Re-sending (rather than extending visibility) keeps the receive count below the DLQ
  `maxReceiveCount = 3`.
- **Touched paths**: `GET /compare/main...<head_sha>` (contents:read). `harness-untrusted` ⇐
  `findings/FND-*/evidence/**`. LATER types (`crosstest`, `lean-build`, `rocq-build`) are defined but off unless
  `ENABLED_JOB_TYPES` lists them.
- **Caps**: running VMs = job rows in RUNNING; job-hours/day = actual runtime of finished jobs + full timeout of
  running ones, per UTC start day. The reaper re-checks against EC2 (ADR 5033).
- **Launch order**: RunInstances first (Spot; on a capacity error, on-demand at once), then the tarball is
  streamed to `jobs/<instance-id>/input.tar.gz` through a byte limiter (200 MiB). The host agent must poll for
  that key (it appears during boot). On oversize or staging failure the VM is terminated and the collector marks
  the check `failure`. The VM learns its job from instance tags `shrincs:job-id`, `shrincs:job-type`,
  `shrincs:pr`, `shrincs:head-sha` (the launch template must enable tags in instance metadata).
- **Spot re-run** (from the reaper): one on-demand attempt, no second quota consumption, same check run.

## Consequences
- The dispatcher role needs `sqs:SendMessage` on the jobs queue and `lambda:InvokeFunction` on `result-collector`.
- "Max 2 consecutive failing heavy builds per lease" is Phase 7 and not implemented.
