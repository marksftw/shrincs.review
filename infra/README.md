# infra/

This directory is the OpenTofu infrastructure for shrincs.review (03 §4). It lives in the monorepo (C31) and is covered by a CODEOWNERS rule that requires a maintainer.

> **UNVERIFIED.** OpenTofu isn't installed in the environment where this was written, so none of the HCL has been through `tofu fmt`, `tofu validate`, `plan` or tflint/checkov. The static checks in `tests/policy` are the only verification so far. Values the spec doesn't give are marked `# UNVERIFIED` in the code.

## What runs where

| Where | What | Code |
|---|---|---|
| Admin box (default VPC, existing) | `tofu plan` and `apply` by hand. **No project workloads** (C4) | — |
| Main VPC `10.42.0.0/16`, public subnets | API host `t4g.medium` (Caddy, Hono and SQLite) and the egress proxy `t4g.nano` | `modules/web-host`, `modules/egress-proxy` |
| Main VPC, orchestrator subnet (no internet route) | The orchestrator Lambda, which reaches the internet only through the proxy | `modules/orchestrator` |
| Runner VPC `10.43.0.0/16` (no IGW, NAT or peering; S3 endpoint and DNS Firewall only) | One job VM per job and one checker VM per verdict | `modules/network`, `modules/runner-fleet` |
| Lambdas outside the VPC | webhook-ingest, hygiene, merge-queue, reconciler, brokers (one per caller), dispatcher, result-collector, reaper, orchestrator-trigger | `modules/github-app-broker`, `modules/runner-fleet`, `modules/orchestrator` |
| CloudFront + ACM + S3 | `shrincs.review`, `www`, `staging` and `artifacts` | `modules/web-host`, `modules/dns` |
| Account-wide | State bucket, CloudTrail, budgets, EBS and IMDS defaults | `bootstrap/` |
| Account-wide | Alarms, SNS, GuardDuty, Access Analyzer | `modules/observability` |
| GitHub | Rulesets M/B1/B2/T1 and labels, applied by hand with the admin App | `modules/github` |

The function source is in `lambdas/`, which is not part of this skeleton. Zip paths are module variables.

## Plan and apply from the admin box (C4, 03 §4.1)

1. Open a fresh Identity Center session with MFA: `aws sso login`. The admin box's instance role is read-only after phase 0 (Q-I14). Don't run any coding agent in this shell.
2. Bootstrap, once:
   ```
   cd infra/bootstrap
   tofu init
   tofu plan -var alert_email=<owner address> -out bootstrap.plan
   tofu apply bootstrap.plan
   ```
   Then uncomment the backend in `bootstrap/versions.tf` and run `tofu init -migrate-state`.
3. Build the Lambda zips and bake the AMIs (`images/`).
4. Production:
   ```
   cd infra/envs/prod
   tofu init
   tofu plan -var alert_email=... -var web_ami_id=... -var proxy_ami_id=... -var runner_ami_id=... -out prod.plan
   ```
   Paste the plan output into the infra PR for review. Apply it only after the PR is approved.
5. To apply the GitHub rulesets and labels, set `enable_github=true` with `bot_app_id` and `orchestrator_app_id`, and supply `GITHUB_APP_*` credentials for the offline admin App in the environment for that one session.

Secrets are created as **empty containers**. Fill them from the admin box with `aws secretsmanager put-secret-value`, so their values never enter state.

The repository slug is configuration: `content_repo` and `platform_repo` in `envs/prod/variables.tf`, both defaulting to `shrincs-review/shrincs.review` (ADR 0001).

## Owner actions the code does NOT do (03 §5.1)

1. Approve installing OpenTofu on the admin box, and approve each `apply`.
2. Set the monthly budget amount and confirm the SNS and Budgets email subscriptions.
3. Provision a dedicated member account in `o-tgrpltm4zn` (preferred), or apply the org CloudTrail and SCPs from `884773773973`. Delete the unused personal reference forks.
4. Create the GitHub org `shrincs-review` in AnchorWatch's GitHub Enterprise. Require 2FA, set the base permission to Read, and create the `maintainers` team.
5. Register `shrincs-review-login` and `shrincs-review-bot` (user authorization off; webhook URL from `aws lambda get-function-url-config`; webhook secret generated on the admin box). Generate the bot key and install the bot.
6. Register `shrincs-review-orchestrator` (no webhook, no `workflows` permission), generate its key, and install it.
7. Apply the org settings and rulesets (manual checklist in `modules/github/README.md`, or `enable_github`).
8. Hand the App keys to `/dev/shm` on the admin box for the KMS import (`docs/runbooks/key-rotation.md`), then confirm the downloaded files are deleted.
9. Transfer `Rob1Ham/shrincs.review` to `shrincs-review/shrincs.review`.
10. At Squarespace: turn on registrar lock and hardware 2FA, confirm auto-renew, keep the registration, and cancel the website plan after cutover.
11. Create the OpenAI and Anthropic project keys and enable the Bedrock models, with a $1,000/month combined hard cap.
12. Choose the email address for CAA `iodef` and for alarms.
13. Create the organization trail and the SCP guardrails from the management account.
14. Set up an Identity Center user with MFA for apply sessions, then attach `shrincs-review-ec2-phase1` and detach `shrincs-review-ec2-admin-use1`.
15. Remove the personal `gh` token from the admin box.
16. Create the offline minisign protocol signing key.
17. Use hardware 2FA on the owner's GitHub and registrar accounts, and give the owner's agents a fine-grained token limited to the repo.
18. Turn on transfer lock for `shrincsnet.com`.

Also done by hand: close 80/443 on `launch-wizard-1`, encrypt the admin box root volume, set the admin box IMDS hop limit to 1, and delete `dev.shrincs.review`.

## Layout

`bootstrap/`, `envs/prod/`, `modules/*` (each has a README naming the spec sections, REQs and threat IDs it implements), `images/` (bake placeholders), `tests/isolation/` (in-VM checks), `tests/policy/` (vitest static checks, `npx vitest run infra/tests`), `docs/runbooks/`, and `docs/adr/` (which points to `/docs/adr`). The threat model is in [THREAT-MODEL.md](THREAT-MODEL.md).

## Spec inconsistencies noted while building

- Web host size: `t4g.small` in the §2.2 diagram, `t4g.medium` in §2.3 A and REQ-1321. **medium** is used.
- Web host ingress: 80/443 in §3.2, but 443 only from the CloudFront prefix list in §2.3 A. **CloudFront-only** is used. How Caddy then gets an ACME certificate for the origin hostname is unresolved.
- The orchestrator is a Lambda in §2.3 C but a VM in §2.2 and §3.1–§3.2. **Lambda** is used, with an optional VM.
- Job VMs: "IAM None" and "no PassRole" in §3.2, but the §2.3 B `shrincs-runner-io` profile needs both a role and PassRole. **The profile** is used.
- The reaper is to invoke `broker-collector`, and the dispatcher is to create check runs, both of which conflict with one-caller, fixed-scope brokers. Scopes were kept as written; see the runner-fleet README.
- CAA `accounturi`: listed as a mitigation in T-27, but §2.3 F says omit it by default. It is optional here.
- GuardDuty and Access Analyzer: in `bootstrap` per the §5 phase 0 text, in `observability` per §4.2. **observability** is used.
- §4.2 has no CloudFront module, although phase 1 names one. CloudFront is in `web-host`.
