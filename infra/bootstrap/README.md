# bootstrap

This is phase 0 (03 §5). It is applied first, by hand, from the admin box in an MFA-backed Identity Center session. It starts with local state; after the first apply, migrate that state into the bucket (see `versions.tf`).

- **State bucket**: versioned, SSE-KMS with key rotation, public access blocked, TLS-only. Locking uses an S3 lock file (`use_lockfile = true` in `envs/prod/backend.tf`).
- **CloudTrail**: a multi-region management-events trail with log-file validation, writing to a bucket under **COMPLIANCE**-mode Object Lock (90 days).
- **Account defaults**: EBS encryption by default; IMDS defaults of IMDSv2 required and hop limit 1; account-level S3 public access block.
- **Budget**: the account budget, $3,000 a month, with email alerts on actual spend at $500, $1,000, $2,000 and $3,000 to `ops+alerts@shrincs.review`. Alerts only: no Budgets action is attached here, so nothing about the website reacts to spend (ADR 5080).
- **`shrincs-review-ec2-phase1`**: a read-only policy that is created here but **not attached**. The owner attaches it and detaches the admin policy.

Implements 03 §3.3 and §4.1, §5 phase 0 and §2.3 G (Audit logs). Threats: T-28, §7.3.

- **Threat detection**: GuardDuty (15-minute findings) and an account-level IAM Access Analyzer (owner decision: phase 0).

Provider: `hashicorp/aws` `= 6.75.0`, OpenTofu `>= 1.13.0, < 1.14.0`; `.terraform.lock.hcl` covers linux_amd64 and linux_arm64. Bucket names default to `shrincs-review-tofu-state-<account_id>` and `shrincs-review-cloudtrail-<account_id>`.

Not done here: the hard-ceiling Budgets action (`modules/runner-fleet`). The org trail and SCPs (owner action 13) are skipped by owner decision: the management account is off-limits (ADR 0012).

State migration after the first apply uses the gitignored `backend_override.tf` (copy `backend_override.tf.example`); always `tofu init -lockfile=readonly`.
