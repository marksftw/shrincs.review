# 0012 — The AWS management account is off-limits

Status: ACCEPTED (owner decision, 2026-12-10)
Date: 2026-12-10
Spec references: 03 §3.3 (owner action 13, Q-I17), §5.1; THREAT-MODEL T-28 and the admin-box section

## Context
03 §3.3 asks for an organization CloudTrail and SCP guardrails applied from the AWS Organization management account
(`884773773973`), or a dedicated member account (Q-I1). The first-test runbook had this as step 1.2. The owner has
decided that the management account is off-limits: all work stays inside account `097610387654`.

## Options considered
1. Keep step 1.2 as an owner action in the management account. Rejected by the owner.
2. Skip it, and rely on in-account controls. **Chosen.**

## Decision
- Runbook step 1.2 and `infra/README.md` owner actions 3 and 13 are marked **skipped by owner decision**.
- Nothing in `infra/` assumes or requires the management account: no `aws_organizations_*` resources, no
  cross-account roles, no SCP data sources. Every root pins `allowed_account_ids = [var.account_id]`.
- Compensating controls already in place: the account CloudTrail trail with a compliance-mode Object Lock bucket
  (bootstrap), CloudTrail change alarms on IAM, KMS, Route 53, Domains and CloudTrail (observability), GuardDuty,
  Access Analyzer, MFA-backed Identity Center apply sessions, and the stepped-down admin box role.

## Consequences
- An attacker with admin in `097610387654` can stop the account trail (the existing log objects remain locked).
  The CloudTrail change alarm is the detection; there is no preventive SCP. Recorded in THREAT-MODEL T-28.
- If the owner later allows a dedicated member account or management-account work, revisit 03 §3.3 action 13.
