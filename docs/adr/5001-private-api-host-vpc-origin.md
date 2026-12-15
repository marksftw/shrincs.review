# 5001 — Private API host behind a CloudFront VPC origin, booted from stock Ubuntu

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A, §2.3 G, §3.1, §3.2 (web host); owner decisions (session 2) recorded for ADR 0009

## Context
03 places the API host in a public subnet with an edge-facing listener and lists conflicting sizes. The owner
settled it: `t4g.medium`, no public ingress, certificates only from ACM, no AMI bake for the web tier.

## Decision
- **Placement.** `t4g.medium`, `standard` credits, 64 GiB encrypted gp3, IMDSv2 with hop limit 1, no key pair,
  SSM only, in the private API subnet `10.42.2.0/24` with no public IP and a route table with no default route.
  S3 and DynamoDB are reached through gateway endpoints, everything else through the egress proxy (ADR 5002).
- **Edge.** CloudFront reaches the host with `aws_cloudfront_vpc_origin` over HTTP on `api_port` (8080). The SG
  admits that port only from the CloudFront origin-facing prefix list and, once its ID is known
  (`vpc_origin_service_sg_id`), from `CloudFront-VPCOrigins-Service-SG`. TLS ends at CloudFront with an ACM
  certificate; there is no certificate on the host.
- **Routing.** Default: S3 origin path `/site`. `/data/api/*` and `/data/api-manifest.json`: the same bucket with
  no origin path. `/api/*`, `/auth/*`, `/internal/*`, `/healthz`: the VPC origin, uncached, all viewer headers
  except Host. `/findings/FND-*`: an origin group, static page first, API host on 403/404. The viewer-request
  function has already rewritten the URI to `.../index.html`, so the API must also serve
  `/findings/<id>/index.html`.
- **Boot.** Stock Ubuntu 24.04 arm64 (Canonical, `099720109477`). cloud-init sets the apt and systemd proxy,
  installs pinned apt packages, writes `/etc/shrincs/api.env` exactly per `infra/host/README.md` (no secret
  values; `SECRET_ARNS` names the four secrets, `INTERNAL_HMAC_KEY` being the shared `internal-hmac` secret) and
  runs `shrincs-install-release <version> <sha256>`: SigV4 fetch of `releases/api-host/<version>.tar.gz` through
  the gateway endpoint, `sha256sum -c`, extract to a temp dir, run `api-host-<version>/host/install.sh`.
- **Change path.** `aws_instance.api` ignores `ami` and `user_data`. Upgrades run `shrincs-install-release` over
  SSM Run Command. A change to `api.env` (for example hostnames at launch) is applied with
  `-replace=module.web_host.aws_instance.api`; the new host restores from the Litestream WAL and snapshots.

## Consequences
- No public IP or listener to harden; the phase 1 test checks the role has no EC2/SQS/KMS rights.
- The VPC-origin SG ID needs a second apply. Instance replacement is the only way to change `api.env`.
