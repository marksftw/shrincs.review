# 5037 — Backend Lambda wiring and additive lib adapters

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 B, §2.3 D; 01 REQ-762; ADRs 5020–5025 (lib), 5030–5036

## Context
The six backend Lambdas were written against narrow ports. Wiring them to `infra/lambdas/lib` turned up four
gaps. The lib `Table` has no Scan and no IN condition. `ObjectStore` cannot upload a stream of unknown length,
which the dispatcher needs for tarballs up to 200 MiB. The lib has no CloudWatch client. `broker-reconciler` cannot
list issues.

## Decision
- **Additive lib APIs** (no existing signature changed):
  - `ScannableTable` with `DynamoTable.scan` / `MemoryTable.scan`.
  - `StreamingObjectStore` with `S3ObjectStore.putStream` / `MemoryObjectStore.putStream`. It does a single
    PutObject up to one part, otherwise a multipart upload with ≥ 5 MiB parts (default 8 MiB buffered), and aborts
    on any stream or S3 error.
- **Jobs table** (`dispatcher/jobs-table.ts`):
  - `state_in` = read the row, then a conditional write on `equals: {state: <read state>}` (optimistic
    concurrency).
  - Every update also requires `exists: [job_id]`, so an update never creates a row.
  - A field set to `undefined` becomes a REMOVE.
  - Expired rows are filtered in `scanJobs`, because TTL deletion is lazy.
- **Reaper metric**: `RunningVMs` is emitted as a CloudWatch Embedded Metric Format log line (namespace
  `Shrincs/Runners`). No SDK client is needed, and the role's `cloudwatch:PutMetricData` grant is unused.
- **Reconciler**: hook deliveries go through `broker-reconciler` actions `list-deliveries` (`since` = lookback,
  ≤ 5 pages) and `redeliver` (one ID per call, so each success is checkpointed). The lease-unverified re-sync
  **Superseded by ADR 5061:** `RESYNC_BROKER_FUNCTION_NAME` was removed; the re-sync listing goes through `broker-reconciler` (`list-lease-unverified`). Original text:   lists issues with a token from the optional `RESYNC_BROKER_FUNCTION_NAME`; if that is unset, the re-sync is
  skipped and a warning is logged.
- **merge-queue** reads the `platform` list from `policy/paths.yaml` at the base branch on each run. If that list
  is unreadable, every path counts as platform and nothing is enqueued.
- **result-collector**: `ObjectStore.put` has no Content-Disposition, so the log is served inline by default.
- **GitHub budgets per invocation**: dispatcher 20 (`GITHUB_CALL_BUDGET`), result-collector 10,
  merge-queue `MAX_API_CALLS_PER_RUN` + 10, sweeper `MAX_API_CALLS_PER_RUN` + 60, reconciler re-sync 10.
- **webhook-ingest**: `check_run.completed` goes to merge-queue only when the run is `shrincs-gate`.
  `check_suite.completed` still goes to merge-queue.

## Consequences
- IAM: dispatcher S3 `PutObject` on `jobs/*` also covers the multipart actions (UploadPart/Complete use
  `s3:PutObject`; Abort needs `s3:AbortMultipartUpload`, which is UNVERIFIED in HCL). The jobs table needs
  `dynamodb:Scan` for result-collector and reaper too (the collector has only Get/Update today).
