# 5083 — Mail under OpenTofu: a separate root `infra/envs/mail` with `import` blocks

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §4.2 (roots), §5 (apply from the admin box); ADR 5081, 5082

## Context
The SES receiving pieces were created by the operator outside OpenTofu. The forwarder needs to reference them: the
bucket for IAM, the topic for the subscription. The bucket policy must keep letting SES write.

## Options considered
1. `import` blocks in `envs/prod`. One state, but every website apply would then also plan mail resources. A mistake
   in either area could show up in the other's plan, and the prod root grows again.
2. **A separate small root `infra/envs/mail`** with its own state key `mail/terraform.tfstate` in the same state
   bucket (chosen). It has a smaller blast radius, its own reviewable plan, and it can be applied before or after the
   website work.
3. Reference the existing resources by name only, without importing them. The bucket policy and rule set would then
   stay unmanaged, and nothing would stop drift.

## Decision
- `infra/envs/mail` has the same pins as the other roots (OpenTofu 1.13, `hashicorp/aws = 6.75.0`). Its lock file
  is the aws entry, identical to bootstrap's.
- These are imported, with `prevent_destroy`:
  - `aws_ses_receipt_rule_set.inbound` (ID `shrincs-review-inbound`);
  - `aws_ses_active_receipt_rule_set.inbound` (same ID);
  - `aws_s3_bucket.mail` (ID `shrincs-review-mail-097610387654`);
  - `aws_s3_bucket_policy.mail` (same ID);
  - `aws_sns_topic.inbound` (ID `arn:aws:sns:us-east-1:097610387654:shrincs-review-mail-inbound`). Its `policy`
    and KMS settings are left alone (`ignore_changes`).
- These are left unmanaged on purpose:
  - **The receipt rule.** Re-declaring its actions exactly is error-prone, and a mismatch rewrites live mail
    routing.
  - The SES domain identity and its DKIM.
  - The Route 53 MX, DKIM and SPF records (ADR 5081).
  - The owner's existing SNS email subscription.
- The bucket policy is rewritten to the documented SES form:
  - `ses.amazonaws.com` `s3:PutObject` on `<bucket>/<prefix>*`;
  - `aws:SourceAccount` = the account;
  - `aws:SourceArn` like `arn:aws:ses:us-east-1:<account>:receipt-rule-set/shrincs-review-inbound:receipt-rule/*`;
  - TLS only.
- A bucket public access block (all true) is declared.
- Created here:
  - role `shrincs-review-mail-forwarder` (least privilege, ADR 5082);
  - its log group;
  - the Lambda;
  - `aws_lambda_permission.sns`;
  - `aws_sns_topic_subscription.forwarder` (protocol `lambda`);
  - optionally `aws_cloudwatch_metric_alarm.forwarder_errors`.
- `tofu.test.ts` now validates every directory under `infra/envs/`, so `bun run check` / `scripts/check-all.sh`
  covers this root and any future one.

## Consequences
- The first plan in this root shows 5 imports and about 7 creates. The bucket policy and the tags on the imported
  bucket and topic may change in place. Any **replace or destroy** means stop. The runbook lists the expected plan.
- If the operator's S3 action uses an object key prefix or a KMS key, `mail_object_prefix` and `mail_kms_key_arn`
  must match it. Otherwise the new bucket policy would block SES writes outside the prefix, or the forwarder could
  not decrypt.
- A future `aws_s3_bucket_notification` on the mail bucket would belong here as well.
