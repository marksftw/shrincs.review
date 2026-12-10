# modules/runner-fleet

Component B, deployed only when `enable_runner_fleet = true`. Each job gets one EC2 VM running one container, and the VM is terminated when the job ends. Acceptance verdicts come from separate checker VMs.

- **Launch templates.** One per job type in `var.job_templates`: `harness-untrusted` (MVP, `c7a.2xlarge`, 15 min), `crosstest` (45 min), and `lean-*`/`rocq-*` (`r7a.2xlarge`, 32 GiB, 90 min). `*-check` templates are tagged `shrincs:role=checker`. Every template requires IMDSv2 with hop limit 1, uses an encrypted gp3 root volume, gets no public IP, terminates on instance-initiated shutdown, and attaches only the `shrincs-runner-io` profile. User data carries only non-secret container limits for the baked host agent.
- **Runner SG.** Zero inbound rules. Egress is 443 to the S3 prefix list plus DNS to the runner-VPC resolver (DNS Firewall). No `0.0.0.0/0`.
- **`shrincs-runner-io` profile** (03 §2.3 B, exact grants): `GetObject` on `toolchains/*` and `jobs/${ec2:InstanceId}/*`, `PutObject` on exactly `results/${ec2:InstanceId}/result.tar.zst`, all locked to the runner S3 endpoint (`aws:SourceVpce`). The results bucket is unversioned and its policy denies any put without `If-None-Match` (`s3:if-none-match`) or from outside that endpoint, so the upload is single-use (a second PUT returns `412`).
- **Queue and table.** SQS job queue with a DLQ; DynamoDB `jobs` table (on-demand, TTL, PITR).
- **Lambdas** (`<lambda_dist_dir>/<name>.zip`, Node 22, arm64):
  - `dispatcher`: reserved concurrency 1, fed by SQS; may re-queue on the job queue and invoke result-collector. `RunInstances` only from these launch templates, in the runner subnets/SG/AMI, with request tag `shrincs:role` in {job, checker} (the dispatcher must pass `TagSpecifications`) and only with the `shrincs-runner-io` instance profile; `iam:PassRole` for exactly that role to EC2. Terminates only `shrincs:role=job`. Invokes `broker-dispatcher` (`contents:read`) and may read the internal HMAC secret.
  - `result-collector`: reserved concurrency 5, triggered by S3 object-created under `results/`. Writes sanitized logs to the artifacts bucket under `logs/`; the only caller of `broker-collector`.
  - `reaper`: every 5 minutes and on EC2 Spot-interruption / state-change events. It closes timed-out jobs by **invoking result-collector**, never a broker.
- **Environment**: exactly each function's `REQUIRED_ENV` (checked by `tests/policy/lambda-env.test.ts`): common `JOBS_TABLE`, `JOB_QUEUE_URL`, `STAGING_BUCKET`, `RESULTS_BUCKET`, `LAUNCH_TEMPLATES`, `RUNNER_SUBNETS`, `CONTENT_REPO`, `PLATFORM_REPO`, `TASK_API_BASE` and the caps; dispatcher `BROKER_FUNCTION_NAME`, `INTERNAL_HMAC_SECRET_ARN`, `COLLECTOR_FUNCTION_NAME`; result-collector `BROKER_FUNCTION_NAME`, `ARTIFACTS_BUCKET`, `ARTIFACTS_BASE_URL`; reaper `COLLECTOR_FUNCTION_NAME`. `AWS_REGION` is set by Lambda. The stale-PR sweeper is in the base deploy (`modules/github-app-broker`); staged inputs expire by lifecycle.
- **Caps** with the spec defaults: 4 VMs, 40 job-h/day, 5 jobs per identity per UTC day, 2 failing heavy builds per lease, 2-minute push debounce, 200 MiB tarball, 100 MiB result.
- **Budgets action.** At 100% of the owner-set hard ceiling, AWS Budgets attaches a deny-`ec2:RunInstances` policy to the dispatcher role.

Implements: 03 §2.1 principles 3 and 7, §2.3 B, §2.3 H (cost caps, Budgets action), §3.2 (dispatcher, result-collector, reaper, build VM, checker VM rows), §3.3. Requirements: REQ-1307, REQ-585, REQ-332, REQ-577, REQ-583. Threats: T-10, T-11, T-12, T-13, T-16, T-17, T-18, A-04, A-10.

Phase 4 exit tests run inside a job VM; see `infra/tests/isolation/`. The checker VM size and the root volume size (40 GiB) are design choices the spec does not give.
