# modules/web-host

Component A: the edge, the private API host and the site deployer (ADR 5001).

- **S3 buckets** (names computed in the root). `site` holds `site/` (the static build, including `site/data/content*`, written only by the site deployer) and `data/api/` (the API host's 15-minute exports). `artifacts` holds the public job logs under `logs/` (180 days) and the private API host releases under `releases/api-host/`. `backups` holds the Litestream WAL in `backups/web-wal/` (7-day lifecycle, not locked) and the `VACUUM INTO` snapshots in `backups/web-snapshots/`; a bucket policy rejects snapshot puts without a 30-day Governance Object Lock. All buckets block public access; CloudFront reads through OAC.
- **ACM certificate** (us-east-1, DNS validation in the existing zone, `create_before_destroy`) for exactly the active names: `site_aliases` plus the artifacts name. No other certificate source exists; CAA allows only `amazon.com` (modules/dns).
- **Site distribution** (`site_aliases`):
  - default behavior: S3 origin with origin path `/site`, plus a viewer-request CloudFront Function that 301s the redirect hosts (`www` at launch) to the canonical name and maps directory URIs to `index.html`;
  - `/data/api/*`: the same bucket with no origin path;
  - `/api/*`, `/auth/*`, `/internal/*`, `/healthz`: the API host through `aws_cloudfront_vpc_origin` (HTTP to `api_port`, default 8080, inside the VPC), caching disabled, all viewer headers except Host;
  - `/findings/FND-*`: an origin group, the static page first and the API host's intake page on 403/404 (03 §2.3 A), 60-second cache.
  - Response headers: the 03 §2.3 A CSP, `nosniff`, `X-Frame-Options: DENY`, short HSTS.
- **Artifacts distribution**: origin path `/logs`, so only the public log prefix is reachable (never `releases/`); `Content-Security-Policy: sandbox`, cookie-less.
- **API host**: `t4g.medium`, `standard` credits, 64 GiB encrypted gp3, IMDSv2 hop 1, no key pair, SSM only, in the **private** API subnet with **no public IP**. The SG allows only `api_port` from the CloudFront origin-facing prefix list and, once its ID is known, the `CloudFront-VPCOrigins-Service-SG`; egress is the egress proxy, the S3 gateway endpoint and the resolver. Status-check auto-recover alarm; DLM daily snapshots, keep 7.
- **Boot** (`cloud-init.yaml.tftpl`, stock Ubuntu 24.04 arm64): apt and every systemd service (including the SSM agent snap) use the egress proxy; pinned apt packages; `/etc/shrincs/api.env` (non-secret: hostnames, repo slugs, buckets, region, secret ARNs, ports); `shrincs-install-release <version> <sha256>` fetches `releases/api-host/<version>.tar.gz` through the S3 gateway endpoint (SigV4 with the instance role), verifies the sha256, unpacks to `/opt/shrincs/releases/<version>` and runs its `install.sh`.
- **IAM role**: SSM core, its log group, `GetObject` on `releases/api-host/*`, put (and restore-read) on the backup prefixes, `PutObject` on `data/api/*`, `GetSecretValue` on its four secrets and the shared internal HMAC secret, and only while `enable_prelaunch_brokers = true` `lambda:InvokeFunction` on `broker-webhost`. No EC2, SQS or KMS rights (phase 1 exit test).
- **Secrets** (empty containers): `api-host/github-client-secret`, `address-hash-key`, `bot-request-key`, `session-signing-key`.
- **site-deployer** Lambda: reserved concurrency 1, every 5 minutes. It verifies the GitHub artifact attestation of the `site-current` release (signer workflow, `refs/heads/main`), then syncs `site/` and invalidates the site distribution. Its role: Get/Put/Delete on `site/*`, ListBucket on prefix `site/`, `cloudfront:CreateInvalidation` on the site distribution, logs, and pre-launch `broker-deployer` (`contents:read`).

Implements: 03 §2.1 principle 2, §2.3 A, §2.3 G, §3.2 (web host), §2.3 H line 1. Requirements: REQ-1306, REQ-1309, REQ-1318, REQ-1321, REQ-1303. Threats: T-02, T-03, T-05, T-06, T-25, T-28.

Notes:
- With the `/findings/FND-*` origin group, the viewer-request function has already rewritten the URI, so the API host receives `/findings/<FND-id>/index.html` when the static page is missing and must serve the intake page for that path too.
- Litestream on the host must not delete WAL objects itself (the role has no delete); the lifecycle rule expires them.
- Config changes that affect `api.env` (for example new hostnames at launch) need `tofu apply -replace=module.web_host.aws_instance.api`; the instance ignores later `user_data` and AMI changes. Release upgrades use `shrincs-install-release` over SSM Run Command.
