output "instance_id" {
  value = aws_instance.web.id
}

output "public_ip" {
  value = aws_eip.web.public_ip
}

output "security_group_id" {
  value = aws_security_group.web.id
}

output "role_arn" {
  value = aws_iam_role.web.arn
}

output "distribution_domains" {
  description = "CloudFront domain per distribution key (prod, staging)."
  value       = { for k, d in aws_cloudfront_distribution.site : k => d.domain_name }
}

output "distribution_ids" {
  value = { for k, d in aws_cloudfront_distribution.site : k => d.id }
}

output "artifacts_distribution_domain" {
  value = aws_cloudfront_distribution.artifacts.domain_name
}

output "artifacts_distribution_id" {
  value = aws_cloudfront_distribution.artifacts.id
}

output "cloudfront_zone_id" {
  description = "Hosted zone ID for CloudFront alias records (a fixed AWS value)."
  value       = aws_cloudfront_distribution.artifacts.hosted_zone_id
}

output "site_bucket" {
  value = aws_s3_bucket.site.bucket
}

output "site_bucket_arn" {
  value = aws_s3_bucket.site.arn
}

output "artifacts_bucket" {
  value = aws_s3_bucket.artifacts.bucket
}

output "artifacts_bucket_arn" {
  value = aws_s3_bucket.artifacts.arn
}

output "backups_bucket" {
  value = aws_s3_bucket.backups.bucket
}

output "backups_bucket_arn" {
  value = aws_s3_bucket.backups.arn
}

output "log_group_name" {
  value = aws_cloudwatch_log_group.web.name
}
