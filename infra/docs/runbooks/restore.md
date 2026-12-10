# Runbook: restore (03 §2.3 A "If compromised", §2.3 G, REQ-614, REQ-1309)

**API host rebuild** (after a compromise or a lost host):
1. Publish a short public incident note (C5).
2. Replace the instance from the baked AMI: taint or replace `module.web_host.aws_instance.web`, then plan and apply. It keeps the same EIP.
3. Restore SQLite. Take the newest `backups/web-snapshots/` snapshot (Governance-locked for 30 days), then replay `backups/web-wal/` with Litestream up to the newest point that is consistent. If the WAL may have been tampered with, restore from the snapshot only.
4. If the database is lost entirely, rebuild it from the repo plus the audit-log export under `data/api/*` (REQ-614). Live auth tokens are not recoverable, so users sign in again.
5. Rotate the four web-host secrets (the sign-in App client secret, the session/API signing key, the `/internal/events` HMAC key and the TLS keys). See `key-rotation.md`.
6. Exit test: the restore must be shown to work in staging before launch (phase 1).

**EBS restore.** DLM keeps 7 daily snapshots tagged `shrincs:backup=daily`. Create a volume from one and swap it in.

**Git and Discussions.** GitHub is the record. The nightly `git clone --mirror` and the GraphQL JSON sync in S3 are the fallback.

**CloudTrail** is kept for 90 days under COMPLIANCE lock and cannot be erased from inside the account. The organization trail in `884773773973` is the second copy.
