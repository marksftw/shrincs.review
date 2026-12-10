# 0009 — Infrastructure choices where 03 conflicts with itself

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.2, §2.3 A–F, §3.2, §4.2, §5 phase 0–1, T-27

## Context
In some places the infrastructure document gives two answers to the same question. The `infra/` skeleton
had to pick one in each case. None of the HCL has been run through `tofu validate` (tofu is not
installed in the build environment); see infra/README.md.

## Decisions (option chosen; alternative)
| Topic | Chosen | Alternative in the spec |
|---|---|---|
| Web host size | `t4g.medium` (§2.3 A) | `t4g.small` (diagram) |
| Web host ingress | 443 from CloudFront only (§2.3 A) | 80/443 open (§3.2). Open: how Caddy gets an ACME certificate with 80 closed |
| Orchestrator | Lambda (§2.3 C) + optional VM launch template | VM (§2.2, §3.x) |
| Job VM IAM | `shrincs-runner-io` profile, PassRole scoped to that role (§2.3 B) | "no role, no PassRole" (§3.2) |
| Reaper → collector | via result-collector (one caller per broker) | reaper calls `broker-collector` directly |
| Dispatcher check runs | broker scope kept at `contents:read` as written | dispatcher creates check runs |
| Dispatcher HMAC | read access to the internal HMAC secret | "dispatcher holds no secret" (§3.2) |
| CAA `accounturi` | optional, off by default (§2.3 F) | mitigation in T-27 |
| GuardDuty / Access Analyzer | `observability` module (§4.2) | `bootstrap` (phase 0) |
| CloudFront | inside `web-host` | its own module (phase 1); not in the §4.2 tree |
| `broker-backup` | disabled by default (no caller yet) | — |
| Site deployer | no role holds the deploy rights yet | not specified |

## Consequences
The owner should confirm each row before the first `plan`. Provider versions (aws 6.20.0, github 6.7.0)
and several sizes and IDs are marked `# UNVERIFIED` in the HCL.
