# 5002 — Egress proxy with per-source allow-lists

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.1 principle 3, §2.3 C (orchestrator egress list), §3.1; owner decision (session 2)

## Context
The private API host and the orchestrator need a few internet names. A NAT gateway would allow everything and
costs more than the whole web tier.

## Decision
- One `t4g.nano` (standard credits, stock Ubuntu 24.04 arm64, IMDSv2 hop 1, SSM only) in public subnet
  `10.42.0.0/24` at a fixed address (`cidrhost(subnet, 10)`), running squid with pinned packages. There is no
  NAT gateway anywhere.
- squid ACLs are **per source CIDR**: each client subnet gets only its own list (`dstdomain -n`), CONNECT to 443
  only, everything else denied. Inbound 3128 is allowed only from the client CIDRs.
  - API host: `allowlist-api.txt` (`api.github.com`, `github.com`, Secrets Manager, SSM, SSM messages, EC2
    messages, CloudWatch Logs in us-east-1) plus `lambda.us-east-1.amazonaws.com` **only while
    `enable_prelaunch_brokers = true`** (the host invokes broker-webhost). apt uses plain HTTP to
    `ports.ubuntu.com` through the same proxy (packages are signature-checked by apt).
  - Orchestrator: exactly the 03 §2.3 C list (`allowlist-orchestrator.txt`).
- S3 and DynamoDB never go through the proxy: gateway endpoints, listed in each client's `NO_PROXY`.

## Consequences
- The proxy is a single point of failure for GitHub and AWS API calls from private hosts (not for S3 or the
  site). Auto-recover covers instance failure.
- Adding a destination is a reviewed change to an allow-list file.
