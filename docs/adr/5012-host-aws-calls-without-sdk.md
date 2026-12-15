# 5012 — AWS calls from the API host without an SDK

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A (IAM role, secrets held), §2.3 G (backups), owner decision "no NAT; proxy + gateway endpoints"

## Context
The host must put snapshots and exports to S3 and read API secrets from Secrets Manager. Stock Ubuntu has no AWS
CLI; bundling the AWS SDK into the release adds several MB and a large dependency tree.

## Decision
`infra/host/src/hostctl.ts` (bundled to `app/hostctl.js`, run by the shipped Bun) implements: IMDSv2 instance-role
credentials, a hand-written SigV4 header signer (tested against the AWS documentation vector and the `get-vanilla`
test-suite vector), S3 `PutObject` with `Content-MD5`, signed payload hash, optional Object Lock and
`If-None-Match: *`, and Secrets Manager `GetSecretValue`. Proxy selection is explicit: `HTTPS_PROXY` unless the
host matches `NO_PROXY` (IMDS and the regional S3 endpoint must be listed so S3 uses the gateway endpoint).
Secrets are written only to `/run/shrincs/api-secrets.env` (tmpfs, 0600, `RuntimeDirectory` removed on stop) and
must match `[A-Za-z0-9+/=._~:@-]` so the env file needs no quoting.

## Consequences
- Small, auditable code; no SDK updates to track. Only the two operations above are supported.
- The host role needs `secretsmanager:GetSecretValue` on the listed ARNs (the current `web-host` module grants none),
  and the proxy must allow `secretsmanager.<region>.amazonaws.com`.
- Snapshots are compressed in memory (zstd from Bun's `node:zlib`); revisit when the DB grows past a few hundred MB.
