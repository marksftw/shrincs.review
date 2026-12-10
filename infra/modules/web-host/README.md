# modules/web-host

Component A: the edge and the API host.

- **S3 buckets.** `site` holds `site/` (static build) and `data/` (the content exports and the 15-minute `data/api/*` exports). `artifacts` holds untrusted job logs (`logs/`, 180 days), served cookie-less at `artifacts.shrincs.review`. `backups` holds the Litestream WAL in `backups/web-wal/` (7-day lifecycle, not locked) and the `VACUUM INTO` snapshots in `backups/web-snapshots/`. A bucket policy rejects any snapshot put that doesn't carry a 30-day Governance Object Lock. All buckets block public access and are read only through CloudFront OAC.
- **ACM certificate** for the apex, `www`, `staging` and `artifacts`, validated by DNS before cutover (03 §2.3 F step 1).
- **CloudFront.** There is one distribution per entry in `var.distributions` (`prod` and `staging`), plus the `artifacts` distribution. `/api/*`, `/auth/*`, `/internal/*` and `/findings/FND-*` go to the API host. A CloudFront Function redirects `www` to the apex. The response-headers policies set the 03 §2.3 A CSP, `nosniff` and a short HSTS. The artifacts distribution sets `Content-Security-Policy: sandbox`.
- **API host.** A `t4g.medium` with `standard` credits and a 64 GiB encrypted gp3 root volume. IMDSv2 is required with hop limit 1. There's no key pair and no port 22. The SG accepts 443 **only** from the CloudFront origin-facing prefix list, and egress is 443 plus DNS to the resolver. The instance has an EIP and a status-check auto-recover alarm.
- **IAM role.** SSM core, put to its own log group, `PutObject` on the two backup prefixes and `data/api/*`, and, only while `prelaunch = true`, `lambda:InvokeFunction` on `broker-webhost`. It has **no** EC2, SQS, KMS or Secrets Manager rights (phase 1 exit test).
- **DLM.** A daily snapshot, keeping 7.

Implements: 03 §2.1 principle 2, §2.3 A, §2.3 G, §3.2 (web host), §2.3 H line 1. Requirements: REQ-1306, REQ-1309, REQ-1318, REQ-1321, REQ-1303. Threats: T-02, T-03, T-05, T-06, T-25, T-28.

Not in this module (manual or on-host):
- The four web-host secrets (sign-in App client secret, session key, `/internal/events` HMAC key, TLS keys) are placed on the encrypted volume out of band over SSM. The role has no Secrets Manager access, as 03 §2.3 A specifies.
- The Caddy, Litestream and deployer configuration is part of `infra/images/web`.

Open points (see the infra README):
- `origin_hostname` isn't named in the spec (UNVERIFIED). The spec doesn't say how Caddy gets an ACME certificate for that origin name when 443 is open only to CloudFront and port 80 is closed.
- The spec doesn't say where the attestation-verifying deployer daemon runs, or which role syncs `site/` and invalidates CloudFront. This role is deliberately not granted those rights.
