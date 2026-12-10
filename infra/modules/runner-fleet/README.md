# modules/runner-fleet

Component B. Each job gets one EC2 VM running one container, and the VM is terminated when the job ends. Acceptance verdicts come from separate checker VMs.

- **Launch templates.** There is one per job type in `var.job_templates`: `harness-untrusted` (MVP, `c7a.2xlarge`, 15 min), `crosstest` (45 min), and `lean-*`/`rocq-*` (`r7a.2xlarge`, 32 GiB, 90 min). The `*-check` templates are tagged `shrincs:role=checker`. Every template requires IMDSv2 with hop limit 1, uses an encrypted gp3 root volume, gets no public IP, terminates on instance-initiated shutdown, and attaches only the `shrincs-runner-io` profile. User data carries only the non-secret container limits that the baked host agent applies: `--network none`, `--pids-limit 4096`, read-only rootfs, a 4 GiB and 200,000-inode work loop, a 1 GiB `noexec` tmpfs, `--cap-drop ALL`, no-new-privileges and a 20 MB log cap.
- **Runner SG.** It has zero inbound rules. Egress is 443 to the S3 prefix list plus DNS to the runner-VPC resolver, where the DNS Firewall is enforced. There is **no `0.0.0.0/0`**.
- **`shrincs-runner-io` profile.** It allows `GetObject` on `toolchains/*` and `jobs/${ec2:InstanceId}/*`, and `PutObject` on exactly `results/${ec2:InstanceId}/result.tar.zst`, all locked to the runner S3 endpoint. The results bucket is unversioned, and its policy denies any put without `If-None-Match` or from outside that endpoint, so the upload is single-use (a second PUT returns `412`).
- **Queue and table.** An SQS job queue with a DLQ, and the DynamoDB `jobs` table (on-demand, with a TTL).
- **Lambdas.** The zips come from `infra/lambdas` via `var.lambda_zips`.
  - `dispatcher`: reserved concurrency 1, fed by SQS. It may call `RunInstances` only with these templates, subnets, SG and AMI, and only with role tags. It may terminate only `shrincs:role=job` instances. It can pass the runner-io role only.
  - `result-collector`: reserved concurrency 5, triggered by S3 `ObjectCreated` on `results/`. It writes sanitized logs to the artifacts bucket under `logs/`.
  - `reaper`: runs on a schedule and on EventBridge `EC2 Spot Instance Interruption Warning` and `EC2 Instance State-change Notification` (`shutting-down`/`terminated`) events.
- **Caps** are passed as variables with the spec defaults: 4 VMs, 40 job-h/day, 5 jobs/user/day, 2 failing heavy builds per lease, 2-minute push debounce, 200 MiB tarball, 100 MiB result.
- **Budgets action.** At 100% of the owner-set hard ceiling, AWS Budgets attaches a deny-`ec2:RunInstances` policy to the dispatcher role.

Implements: 03 §2.1 principles 3 and 7, §2.3 B, §2.3 H (cost caps, Budgets action), §3.2 (dispatcher, result-collector, reaper, build VM, checker VM rows), §3.3. Requirements: REQ-1307, REQ-585, REQ-332, REQ-577, REQ-583. Threats: T-10, T-11, T-12, T-13, T-16, T-17, T-18, A-04, A-10.

Phase 4 exit tests run inside a job VM; see `infra/tests/isolation/`.

UNVERIFIED and open points:
- `iam:PassRole` for the runner-io profile (03 §3.2 says "no PassRole"; the later §2.3 B profile needs it).
- The reaper closes check runs through `result-collector` rather than calling `broker-collector` itself, to keep one caller per broker.
- 03 webhook-flow step 4 says the dispatcher "creates an `in_progress` check run via the broker", but `broker-dispatcher` is fixed at `contents:read`. That scope was **not** widened here.
- The checker VM size, the root volume size, bucket lifecycles, Lambda memory and timeouts, and the reaper cadence.
- The `s3:if-none-match` bucket-policy condition key.
