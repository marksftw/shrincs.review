output "broker_function_arns" {
  description = "Broker ARN per caller. Callers get invoke rights on their own broker only."
  value       = { for k, f in aws_lambda_function.broker : k => f.arn }
}

output "app_key_aliases" {
  value = { for k, a in aws_kms_alias.app : k => a.name }
}

output "app_key_ids" {
  description = "Key IDs for `aws kms get-parameters-for-import` during the key import (runbook key-rotation.md)."
  value       = { for k, key in aws_kms_external_key.app : k => key.id }
}

output "webhook_secret_arn" {
  value = aws_secretsmanager_secret.webhook.arn
}

output "internal_hmac_secret_arn" {
  value = aws_secretsmanager_secret.internal_hmac.arn
}

output "function_names" {
  value = { for k, f in aws_lambda_function.fn : k => f.function_name }
}

output "audit_bucket" {
  value = aws_s3_bucket.audit.bucket
}

# The webhook-ingest function URL is intentionally not an output (03 §2.3 D step 1).
