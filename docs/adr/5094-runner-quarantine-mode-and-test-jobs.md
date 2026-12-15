# 5094 — Runner fleet quarantine mode and phase 4 test jobs

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 B (Job VM design, Lifetime & Spot recovery, Concurrency and cost caps, Network, DNS), §3.2
(dispatcher, result-collector, reaper rows), §3.3, §5 phase 4; T-10, T-11, T-16; `infra/images/runner/CONTRACT.md`
§0-§4; ADRs 5031, 5033, 5080

## Context
Phase 4 has to prove the runner isolation (03 §2.3 B, §3.3) on the real fleet before any submitter code reaches it:
tar bombs, container and host isolation, the single-use result upload, a hung VM, a Spot interruption and the
eligibility gate. Those tests need a VM launched from the production launch templates with operator-chosen input,
which the live path (PR event → GitHub tarball → quota) cannot provide. They must not touch GitHub (no check runs on
a PR that doesn't exist, no public log), and real PR events must not reach a fleet that has not passed them yet.

## Options considered
1. **A separate test stack** (own templates, queue, Lambdas). Tests something other than production; rejected.
2. **Dispatcher-only switch** (an env flag). One layer: a bad apply or a bug in the flag check lets PR events or
   GitHub brokers in, and the quarantine-only grants (fixture read, FIS) would exist in live too.
3. **A root variable that shapes the plan, plus a dispatcher mode that gates messages** (chosen).

## Decision
- Root variable `runner_fleet_mode` (`envs/prod`, default `quarantine`, validated `quarantine | live`), passed to
  `modules/runner-fleet` as `mode` (validated again). It matters only with `enable_runner_fleet = true`.
- **Layer 1, the plan.** In quarantine, webhook-ingest gets no jobs queue (`JOB_QUEUE_URL = "disabled"`, no
  `sqs:SendMessage` grant; the disabled route is a logged no-op instead of a failing send), `broker-dispatcher` and
  `broker-collector` do not exist (the dispatcher keeps the deterministic name in `BROKER_FUNCTION_NAME`, so nothing
  can mint a token), the dispatcher may `s3:GetObject` on `<staging>/test-fixtures/*` only, the launch-template user
  data says `mode = "quarantine"`, and the FIS template `aws_fis_experiment_template.spot_requeue` plus its role exist.
- **Layer 2, the dispatcher** (`DISPATCH_MODE`). `quarantine` drops `event`/`debounced` messages
  (`quarantine:ignored`) and requeues of real jobs, and runs `type: "test"` messages after strict validation
  (unknown keys, wrong types and out-of-range values are rejected, never defaulted). `live` drops every test message
  and every requeue of a test row (`ignored:test-disabled`).
- **Test jobs** (CONTRACT §2) are rows `test-<test_id>` with `pr: 0`, a zero SHA, `author_id: 0` and a `test` field.
  VM scenarios stream `test-fixtures/<sha256>.tar.gz` through a size limit and a sha256 check into the per-VM input
  key (mismatch: VM terminated, row `FAILED`, `fixture-mismatch`), then write `job.json`. The VM is tagged
  `shrincs:test=true`, `shrincs:test-scenario=<scenario>`. Caps apply; test rows are never "obsolete" for
  cancel-on-push and never write `latest#`. `eligibility` makes the real quota call and writes a terminal row; no VM.
  A Spot-interrupted test row is re-run once on demand as `<id>-a2` keeping `test`. `deadline_minutes` overrides the
  reaper deadline for that row. The reaper is unchanged. The result-collector claims and records test rows exactly
  like real ones but never calls the checks port and never writes to the public artifacts bucket.
- **Live jobs** also get `job.json` after the input, with `evidence_dirs` from the touched `findings/FND-<digits>/
  evidence/**` paths (stored on the row so the on-demand re-run reuses them).

### What flipping `runner_fleet_mode` to `live` changes in the plan
- update `module.runner_fleet[0].aws_lambda_function.fn["dispatcher"]` (`DISPATCH_MODE = live`);
- update `module.runner_fleet[0].aws_iam_role_policy.dispatcher` (statement `ReadTestFixturesQuarantineOnly` removed);
- update `module.runner_fleet[0].aws_launch_template.job[*]` (all six; user data `mode`, new default version);
- destroy `module.runner_fleet[0].aws_fis_experiment_template.spot_requeue[0]`,
  `aws_iam_role_policy.fis_spot_test[0]`, `aws_iam_role.fis_spot_test[0]`;
- create in `module.github_app_broker`, for `dispatcher` and `collector`: `aws_iam_role.broker[k]`,
  `aws_cloudwatch_log_group.broker[k]`, `aws_iam_role_policy.broker[k]`, `aws_lambda_function.broker[k]`,
  `aws_lambda_permission.broker_caller[k]`; update `aws_kms_external_key.app["bot-1"]` (key policy signers);
- update `module.github_app_broker.aws_lambda_function.fn["webhook-ingest"]` (`JOB_QUEUE_URL`) and
  `aws_iam_role_policy.webhook_ingest` (jobs queue in the `Queues` SendMessage statement);
- create `module.observability.aws_cloudwatch_metric_alarm.lambda_errors["shrincs-review-broker-dispatcher"]` and
  `["shrincs-review-broker-collector"]`.

## Consequences
- **Why test messages only in quarantine.** In live, webhook-ingest (internet-facing, driven by GitHub webhooks)
  holds `sqs:SendMessage` on the jobs queue. It only ever forwards normalized events, but accepting test messages
  there would make a webhook-ingest bug a way to run operator-chosen fixtures with `test.selftest` honoured. In
  quarantine webhook-ingest has no grant, so the **only** principals that can inject are those with
  `sqs:SendMessage` on the jobs queue: the dispatcher role (deferrals, debounce), the reaper role (Spot requeue)
  and account administrators (operator credentials, `infra/tests/phase4/inject.sh`).
- **Threat notes.** A test message can only pick a fixture already in `test-fixtures/` (operator upload; hash
  pinned), one of the fixed scenarios and self-tests, and bounded hold/deadline values; it cannot change the launch
  template, instance type, SG, profile or user data, so isolation is the same as for real jobs (T-16). Caps and
  the Budgets action still bound cost (T-10). `eligibility` spends real quota for the named person, so the
  dispatcher only accepts persons listed in `TEST_PERSON_IDS` (root var `runner_test_person_ids`, quarantine only,
  default `[]` = scenario refused with `not-configured`): any `sqs:SendMessage` holder, including a compromised
  reaper role, can at most spend the test person's quota, never a real contributor's. The allowlist and the
  existing-row check run before the quota call, so a repeated `test_id` never consumes again.
- **Holds and caps.** `hold_seconds` (≤ 300, also clamped by the agent) keeps a test VM up after its row is terminal.
  The cap check counts a terminal test row that had a VM as running until `finished_at + hold_seconds + 120 s`, and
  job-hours include the hold, so holds cannot push the fleet past `MAX_RUNNING_VMS` or the daily job-hours cap. The FIS role can interrupt
  only instances tagged with both test tags (FIS AND-semantics of resource tags and `DescribeInstances` on `*` are
  UNVERIFIED against AWS). Real jobs never carry `shrincs:test`. The host agent honours `test` only when its user
  data says quarantine, so a stray `test` in `job.json` on a live VM is inert.
- Test rows still get `job-started` re-sends from the unchanged reaper (no check run ever exists); the collector
  answers `test-job` and does nothing.
- Going live is a reviewed `tofu apply` with `runner_fleet_mode = "live"` after the phase 4 report; the plan above
  is the checklist.
