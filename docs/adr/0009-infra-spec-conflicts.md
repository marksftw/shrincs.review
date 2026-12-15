# 0009 — Infrastructure choices where 03 conflicts with itself

Status: ACCEPTED (owner, 2026-12-10), with the owner decision below
Date: 2026-12-10
Spec references: 03 §2.2, §2.3 A–G, §3.2, §4.2, §5 phases 0–1, T-27

## Context
In some places the infrastructure document gives two answers to the same question. Session 1's `infra/` skeleton
picked one in each case and asked the owner to confirm each row before the first `plan`.

## Owner decision 2026-12-10
The owner settled every row. Where the decision differs from session 1's pick, the "Session 1" column says so.

| Topic | Decision | Session 1 |
|---|---|---|
| API host size | `t4g.medium` (64 GiB encrypted gp3, `standard` credits) | same |
| API host network and TLS | Private subnet with **no public IP and no public ingress**. CloudFront reaches it through a **CloudFront VPC origin** (plain HTTP inside the VPC). **No ACME or Let's Encrypt anywhere.** Certificates come from ACM only, and CAA allows only `amazon.com` | public subnet, 443 from the CloudFront prefix list, Caddy with ACME (left open) |
| Orchestrator | A Lambda | Lambda + optional VM |
| Job VM IAM | The narrow `shrincs-runner-io` instance profile, with PassRole scoped to that one role | same |
| Reaper → collector | The reaper calls the result-collector, never a broker | same |
| Dispatcher check runs | The dispatcher's broker scope stays `contents:read` | same |
| Dispatcher secret | The dispatcher may read the internal HMAC secret | same |
| CAA `accounturi` | Moot: no ACME CA is allowed | optional, off |
| GuardDuty / Access Analyzer | In `bootstrap` (phase 0) | `observability` |
| CloudFront | Stays inside `web-host` | same |
| `broker-backup` | Disabled | same |
| Site deployer | A dedicated `site-deployer` Lambda with its own role. The role may only write the site prefix in S3 and create CloudFront invalidations. The Lambda verifies the build attestation (03 §2.3 A) | no role held the deploy rights |

The owner also decided:
- **Machine images:** the API host and the egress proxy boot from the stock Ubuntu 24.04 LTS arm64 image. cloud-init
  installs pinned packages and the release artifact from the artifacts bucket. Baked AMIs and the runner image come later.
- **First deploy:** the runner fleet and the orchestrator are separately switchable modules (`enable_runner_fleet`,
  `enable_orchestrator`, both default off).
- **Hostnames:** there is one environment (`envs/prod`), and its hostnames are variables. The first test deploy serves
  only `staging.shrincs.review` plus `artifacts.shrincs.review`. Launch adds the apex and `www`. The hosted zone
  already exists and is read as a data source. Apex and `www` records don't change until launch.
- **Model providers:** only AWS Bedrock (Claude Opus 5.5 through the `us.anthropic.claude-opus-5-5` inference
  profile) is available. The orchestrator's providers are configurable, so it can run Bedrock-only.

## Consequences
- Because no CA other than Amazon may issue for the domain, origin TLS can't use a public certificate on the host.
  CloudFront → API host traffic is HTTP on the VPC origin, inside AWS's network. Viewer TLS terminates at CloudFront
  with ACM. The related choices are in ADR 5001 (private API host and boot), 5002 (egress proxy allow-lists), 5003
  (hostnames and the launch switch) and 5004 (Lambda packaging and feature switches).
- The API host has no internet route. It reaches GitHub, Secrets Manager, SSM and CloudWatch Logs through the egress
  proxy's per-source allow-list, and S3 through the gateway endpoint.
- The CAA records sit on the managed names before launch. A CAA record at the apex would stop the current apex host
  from renewing its certificate. At launch the CAA moves to the apex together with the A/AAAA alias records
  (docs/runbooks/launch.md).
- Provider versions are pinned to the versions available in the mirror (aws 6.75.0, github 6.13.0, ...). The lock
  files cover linux_amd64 and linux_arm64.
