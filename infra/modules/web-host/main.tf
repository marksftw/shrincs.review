# web-host: component A. CloudFront + ACM + S3 edge, and the API host (Hono + SQLite behind Caddy).
# 03 §2.3 A, §2.3 G, §3.2 (web host row). REQ-1306, REQ-1321, REQ-1303. Threats T-02..T-07, T-28.
# The host holds no AWS power and no GitHub write power (03 §2.1 principle 2).

terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

data "aws_caller_identity" "current" {}

locals {
  buckets = {
    site      = "${var.name_prefix}-site-${data.aws_caller_identity.current.account_id}"
    artifacts = "${var.name_prefix}-artifacts-${data.aws_caller_identity.current.account_id}"
    backups   = "${var.name_prefix}-backups-${data.aws_caller_identity.current.account_id}"
  }
  all_aliases = concat(flatten([for d in var.distributions : d.aliases]), [var.artifacts_domain])
  # 03 §2.3 A: dynamic routes go to the API host.
  api_paths = ["/api/*", "/auth/*", "/internal/*", "/findings/FND-*"]
  # 03 §2.3 A: content security policy for the site.
  site_csp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
}

# ---------------------------------------------------------------- S3 (site/ + data/, artifacts, backups)

resource "aws_s3_bucket" "site" {
  bucket = local.buckets.site
  tags   = { "shrincs:role" = "web" }
}

resource "aws_s3_bucket" "artifacts" {
  bucket = local.buckets.artifacts
  tags   = { "shrincs:role" = "artifacts" }
}

resource "aws_s3_bucket" "backups" {
  bucket              = local.buckets.backups
  object_lock_enabled = true
  tags                = { "shrincs:role" = "backup" }
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_public_access_block" "artifacts" {
  bucket                  = aws_s3_bucket.artifacts.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_public_access_block" "backups" {
  bucket                  = aws_s3_bucket.backups.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "all" {
  for_each = { site = aws_s3_bucket.site.id, artifacts = aws_s3_bucket.artifacts.id, backups = aws_s3_bucket.backups.id }
  bucket   = each.value
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "all" {
  for_each = { site = aws_s3_bucket.site.id, artifacts = aws_s3_bucket.artifacts.id, backups = aws_s3_bucket.backups.id }
  bucket   = each.value
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "site" {
  bucket = aws_s3_bucket.site.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_versioning" "backups" {
  bucket = aws_s3_bucket.backups.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "backups" {
  bucket = aws_s3_bucket.backups.id
  rule {
    id     = "web-wal-7d"
    status = "Enabled"
    filter {
      prefix = "backups/web-wal/"
    }
    expiration {
      days = var.wal_retention_days
    }
    noncurrent_version_expiration {
      noncurrent_days = var.wal_retention_days
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id
  rule {
    id     = "job-logs"
    status = "Enabled"
    filter {
      prefix = "logs/"
    }
    expiration {
      days = var.artifact_log_retention_days
    }
  }
}

# Snapshot prefix must be written with a Governance lock (03 §2.3 G); WAL prefix is not locked.
resource "aws_s3_bucket_policy" "backups" {
  bucket = aws_s3_bucket.backups.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "TlsOnly"
        Effect    = "Deny"
        Principal = "*"
        Action    = "s3:*"
        Resource  = [aws_s3_bucket.backups.arn, "${aws_s3_bucket.backups.arn}/*"]
        Condition = { Bool = { "aws:SecureTransport" = "false" } }
      },
      {
        Sid       = "SnapshotsMustBeGovernanceLocked"
        Effect    = "Deny"
        Principal = "*"
        Action    = "s3:PutObject"
        Resource  = "${aws_s3_bucket.backups.arn}/backups/web-snapshots/*"
        Condition = {
          StringNotEquals = { "s3:object-lock-mode" = "GOVERNANCE" }
        }
      },
      {
        Sid       = "SnapshotsMinRetention"
        Effect    = "Deny"
        Principal = "*"
        Action    = "s3:PutObject"
        Resource  = "${aws_s3_bucket.backups.arn}/backups/web-snapshots/*"
        Condition = {
          NumericLessThan = { "s3:object-lock-remaining-retention-days" = tostring(var.snapshot_lock_days) }
        }
      }
    ]
  })
}

# ---------------------------------------------------------------- ACM (DNS-01 validation, us-east-1)

resource "aws_acm_certificate" "edge" {
  domain_name               = var.apex_domain
  subject_alternative_names = [for a in local.all_aliases : a if a != var.apex_domain]
  validation_method         = "DNS"
  lifecycle {
    create_before_destroy = true
  }
  tags = { "shrincs:role" = "web" }
}

resource "aws_route53_record" "acm_validation" {
  for_each = {
    for o in aws_acm_certificate.edge.domain_validation_options : o.domain_name => {
      name   = o.resource_record_name
      type   = o.resource_record_type
      record = o.resource_record_value
    }
  }
  zone_id         = var.zone_id
  name            = each.value.name
  type            = each.value.type
  ttl             = 300
  records         = [each.value.record]
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "edge" {
  certificate_arn         = aws_acm_certificate.edge.arn
  validation_record_fqdns = [for r in aws_route53_record.acm_validation : r.fqdn]
}

# ---------------------------------------------------------------- CloudFront

data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

data "aws_cloudfront_cache_policy" "disabled" {
  name = "Managed-CachingDisabled"
}

data "aws_cloudfront_origin_request_policy" "all_viewer_except_host" {
  name = "Managed-AllViewerExceptHostHeader"
}

resource "aws_cloudfront_origin_access_control" "s3" {
  name                              = "${var.name_prefix}-s3"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_response_headers_policy" "site" {
  name = "${var.name_prefix}-site-headers"
  security_headers_config {
    content_security_policy {
      content_security_policy = local.site_csp
      override                = true
    }
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 86400 # short max-age, no preload until stable (03 §2.3 G)
      include_subdomains         = false
      preload                    = false
      override                   = true
    }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin" # UNVERIFIED: not in spec
      override        = true
    }
  }
}

resource "aws_cloudfront_response_headers_policy" "artifacts" {
  name = "${var.name_prefix}-artifacts-headers"
  security_headers_config {
    content_security_policy {
      content_security_policy = "sandbox"
      override                = true
    }
    content_type_options {
      override = true
    }
    strict_transport_security {
      access_control_max_age_sec = 86400
      include_subdomains         = false
      preload                    = false
      override                   = true
    }
  }
}

# www -> apex redirect (03 §2.3 A).
resource "aws_cloudfront_function" "www_redirect" {
  name    = "${var.name_prefix}-www-redirect"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = <<-EOT
    function handler(event) {
      var host = event.request.headers.host && event.request.headers.host.value;
      if (host === "www.${var.apex_domain}") {
        return { statusCode: 301, statusDescription: "Moved Permanently",
                 headers: { location: { value: "https://${var.apex_domain}" + event.request.uri } } };
      }
      return event.request;
    }
  EOT
}

resource "aws_cloudfront_distribution" "site" {
  for_each        = var.distributions
  enabled         = true
  is_ipv6_enabled = true
  aliases         = each.value.aliases
  price_class     = var.price_class
  comment         = "${var.name_prefix} ${each.key}"

  origin {
    origin_id                = "site"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_path              = each.value.site_origin_path
    origin_access_control_id = aws_cloudfront_origin_access_control.s3.id
  }

  # /data/* is a separate prefix so site deploys never clobber the 15-minute API exports.
  origin {
    origin_id                = "data"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.s3.id
  }

  origin {
    origin_id   = "api"
    domain_name = var.origin_hostname
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  default_cache_behavior {
    target_origin_id           = "site"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.site.id
    compress                   = true
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.www_redirect.arn
    }
  }

  ordered_cache_behavior {
    path_pattern               = "/data/*"
    target_origin_id           = "data"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.site.id
    compress                   = true
  }

  dynamic "ordered_cache_behavior" {
    for_each = local.api_paths
    content {
      path_pattern               = ordered_cache_behavior.value
      target_origin_id           = "api"
      viewer_protocol_policy     = "https-only"
      allowed_methods            = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
      cached_methods             = ["GET", "HEAD"]
      cache_policy_id            = data.aws_cloudfront_cache_policy.disabled.id
      origin_request_policy_id   = data.aws_cloudfront_origin_request_policy.all_viewer_except_host.id
      response_headers_policy_id = aws_cloudfront_response_headers_policy.site.id
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.edge.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  tags = { "shrincs:role" = "web" }
}

resource "aws_cloudfront_distribution" "artifacts" {
  enabled         = true
  is_ipv6_enabled = true
  aliases         = [var.artifacts_domain]
  price_class     = var.price_class
  comment         = "${var.name_prefix} artifacts (untrusted, cookie-less)"

  origin {
    origin_id                = "artifacts"
    domain_name              = aws_s3_bucket.artifacts.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.s3.id
  }

  default_cache_behavior {
    target_origin_id           = "artifacts"
    viewer_protocol_policy     = "redirect-to-https"
    allowed_methods            = ["GET", "HEAD"]
    cached_methods             = ["GET", "HEAD"]
    cache_policy_id            = data.aws_cloudfront_cache_policy.optimized.id
    response_headers_policy_id = aws_cloudfront_response_headers_policy.artifacts.id
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.edge.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  tags = { "shrincs:role" = "artifacts" }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "CloudFrontOacRead"
      Effect    = "Allow"
      Principal = { Service = "cloudfront.amazonaws.com" }
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.site.arn}/*"
      Condition = { StringEquals = { "AWS:SourceArn" = [for d in aws_cloudfront_distribution.site : d.arn] } }
    }]
  })
}

resource "aws_s3_bucket_policy" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid       = "CloudFrontOacRead"
      Effect    = "Allow"
      Principal = { Service = "cloudfront.amazonaws.com" }
      Action    = "s3:GetObject"
      Resource  = "${aws_s3_bucket.artifacts.arn}/*"
      Condition = { StringEquals = { "AWS:SourceArn" = aws_cloudfront_distribution.artifacts.arn } }
    }]
  })
}

# ---------------------------------------------------------------- API host

data "aws_ec2_managed_prefix_list" "cloudfront_origin" {
  name = "com.amazonaws.global.cloudfront.origin-facing"
}

resource "aws_security_group" "web" {
  name        = "${var.name_prefix}-web"
  description = "API host: 443 only from CloudFront origin-facing prefix list; no port 22"
  vpc_id      = var.vpc_id
  tags        = { "shrincs:role" = "web" }
}

resource "aws_vpc_security_group_ingress_rule" "web_https_from_cloudfront" {
  security_group_id = aws_security_group.web.id
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
  prefix_list_id    = data.aws_ec2_managed_prefix_list.cloudfront_origin.id
  description       = "CloudFront origin-facing only"
}

resource "aws_vpc_security_group_egress_rule" "web_https" {
  security_group_id = aws_security_group.web.id
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
  cidr_ipv4         = "0.0.0.0/0"
  description       = "GitHub OAuth and GraphQL, ACME, SSM, S3"
}

resource "aws_vpc_security_group_egress_rule" "web_dns_udp" {
  security_group_id = aws_security_group.web.id
  ip_protocol       = "udp"
  from_port         = 53
  to_port           = 53
  cidr_ipv4         = var.vpc_resolver_cidr
}

resource "aws_vpc_security_group_egress_rule" "web_dns_tcp" {
  security_group_id = aws_security_group.web.id
  ip_protocol       = "tcp"
  from_port         = 53
  to_port           = 53
  cidr_ipv4         = var.vpc_resolver_cidr
}

resource "aws_cloudwatch_log_group" "web" {
  name              = "/${var.name_prefix}/web"
  retention_in_days = var.log_retention_days
  tags              = { "shrincs:role" = "web" }
}

data "aws_iam_policy_document" "ec2_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "web" {
  name               = "${var.name_prefix}-web"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume.json
  tags               = { "shrincs:role" = "web" }
}

resource "aws_iam_role_policy_attachment" "web_ssm" {
  role       = aws_iam_role.web.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

data "aws_iam_policy_document" "web" {
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.web.arn}:*"]
  }
  statement {
    sid     = "BackupsPutOnly"
    actions = ["s3:PutObject", "s3:PutObjectRetention"]
    resources = [
      "${aws_s3_bucket.backups.arn}/backups/web-wal/*",
      "${aws_s3_bucket.backups.arn}/backups/web-snapshots/*",
    ]
  }
  statement {
    sid       = "ApiDataExport"
    actions   = ["s3:PutObject"]
    resources = ["${aws_s3_bucket.site.arn}/data/api/*"]
  }
  dynamic "statement" {
    for_each = var.prelaunch && var.broker_webhost_arn != "" ? [1] : []
    content {
      sid       = "PrelaunchBrokerWebhost"
      actions   = ["lambda:InvokeFunction"]
      resources = [var.broker_webhost_arn]
    }
  }
}

resource "aws_iam_role_policy" "web" {
  name   = "web-host"
  role   = aws_iam_role.web.id
  policy = data.aws_iam_policy_document.web.json
}

resource "aws_iam_instance_profile" "web" {
  name = "${var.name_prefix}-web"
  role = aws_iam_role.web.name
}

resource "aws_instance" "web" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  subnet_id              = var.subnet_id
  vpc_security_group_ids = [aws_security_group.web.id]
  iam_instance_profile   = aws_iam_instance_profile.web.name
  # No key pair: admin access is SSM Session Manager only (03 §2.3 A).

  credit_specification {
    cpu_credits = "standard" # override the account's t4g `unlimited` default (03 §1.4, T-06)
  }

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }

  root_block_device {
    volume_type = "gp3"
    volume_size = var.root_volume_gib
    encrypted   = true
  }

  tags        = { Name = "${var.name_prefix}-web", "shrincs:role" = "web", "shrincs:backup" = "daily" }
  volume_tags = { "shrincs:role" = "web", "shrincs:backup" = "daily" }

  lifecycle {
    ignore_changes = [ami]
  }
}

resource "aws_eip" "web" {
  domain   = "vpc"
  instance = aws_instance.web.id
  tags     = { Name = "${var.name_prefix}-web", "shrincs:role" = "web" }
}

# Auto-recover on system status-check failure (03 §2.3 G).
resource "aws_cloudwatch_metric_alarm" "web_recover" {
  alarm_name          = "${var.name_prefix}-web-auto-recover"
  namespace           = "AWS/EC2"
  metric_name         = "StatusCheckFailed_System"
  dimensions          = { InstanceId = aws_instance.web.id }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 2
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  alarm_actions       = ["arn:aws:automate:${var.region}:ec2:recover"]
}

# ---------------------------------------------------------------- DLM daily snapshots, keep 7

data "aws_iam_policy_document" "dlm_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["dlm.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "dlm" {
  name               = "${var.name_prefix}-dlm"
  assume_role_policy = data.aws_iam_policy_document.dlm_assume.json
}

resource "aws_iam_role_policy_attachment" "dlm" {
  role       = aws_iam_role.dlm.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSDataLifecycleManagerServiceRole"
}

resource "aws_dlm_lifecycle_policy" "web" {
  description        = "${var.name_prefix} web host daily snapshots"
  execution_role_arn = aws_iam_role.dlm.arn
  state              = "ENABLED"
  policy_details {
    resource_types = ["VOLUME"]
    target_tags    = { "shrincs:backup" = "daily" }
    schedule {
      name = "daily"
      create_rule {
        interval      = 24
        interval_unit = "HOURS"
        times         = ["04:00"] # UNVERIFIED: time of day not in spec
      }
      retain_rule {
        count = var.ebs_snapshot_keep
      }
      copy_tags = true
    }
  }
}
