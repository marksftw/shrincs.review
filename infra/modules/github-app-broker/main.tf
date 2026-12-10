# github-app-broker: KMS-held GitHub App keys, one broker per caller with a fixed scope,
# webhook-ingest (function URL), reconciler, hygiene, merge-queue.
# 03 §2.3 D ("Where private keys live", "Webhook flow"), §2.3 E, §3.2. REQ-751, REQ-1306, REQ-1308.
# Threats T-08, T-09, T-14, T-15, T-31, A-05.

terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

data "aws_caller_identity" "current" {}

locals {
  account_id = data.aws_caller_identity.current.account_id

  # Fixed scope per broker. The broker never trusts a scope requested in the caller's event.
  # `enabled` uses only plan-time-known values; caller ARNs may be unknown until apply.
  broker_defs = {
    dispatcher   = { enabled = true, app = "bot", caller = var.external_callers.dispatcher, mode = "installation-token", permissions = { contents = "read" } }
    collector    = { enabled = true, app = "bot", caller = var.external_callers.collector, mode = "installation-token", permissions = { checks = "write" } }
    hygiene      = { enabled = true, app = "bot", caller = aws_iam_role.fn["hygiene"].arn, mode = "installation-token", permissions = { contents = "read", checks = "write", issues = "write", pull_requests = "write", discussions = "write" } }
    merge        = { enabled = true, app = "bot", caller = aws_iam_role.fn["merge-queue"].arn, mode = "installation-token", permissions = { contents = "write", pull_requests = "write" } }
    backup       = { enabled = var.enable_backup_broker, app = "bot", caller = var.external_callers.backup, mode = "installation-token", permissions = { contents = "read", issues = "read", discussions = "read" } }
    webhost      = { enabled = var.prelaunch, app = "bot", caller = var.external_callers.webhost, mode = "installation-token", permissions = { contents = "read" } }
    orchestrator = { enabled = true, app = "orchestrator", caller = var.external_callers.orchestrator, mode = "installation-token", permissions = { contents = "write", pull_requests = "write", issues = "write", discussions = "write" } }
    # Executes GET /app/hook/deliveries and POST .../attempts itself; never returns the App JWT.
    reconciler = { enabled = true, app = "bot", caller = aws_iam_role.fn["reconciler"].arn, mode = "hook-deliveries", permissions = {} }
  }
  brokers = { for k, v in local.broker_defs : k => v if v.enabled }

  fn_names = toset(["webhook-ingest", "hygiene", "merge-queue", "reconciler"])
}

# ---------------------------------------------------------------- KMS: imported App keys (no key material here)

# The owner imports key material from /dev/shm on the admin box (runbook key-rotation.md). IaC never sees it.
# UNVERIFIED: aws_kms_external_key support for asymmetric key_spec/key_usage in the pinned provider version.
resource "aws_kms_external_key" "app" {
  for_each    = var.app_keys
  description = "${var.name_prefix} GitHub App ${each.value.app} key (${each.key}), imported, non-exportable"
  key_spec    = "RSA_2048"
  key_usage   = "SIGN_VERIFY"
  enabled     = true
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "AccountAdmin"
        Effect    = "Allow"
        Principal = { AWS = "arn:aws:iam::${local.account_id}:root" }
        Action    = "kms:*"
        Resource  = "*"
      },
      {
        Sid       = "BrokersSign"
        Effect    = "Allow"
        Principal = { AWS = [for k, b in local.brokers : aws_iam_role.broker[k].arn if b.app == each.value.app] }
        Action    = ["kms:Sign", "kms:DescribeKey"]
        Resource  = "*"
      }
    ]
  })
  tags = { "shrincs:role" = "broker", "shrincs:app" = each.value.app }
}

resource "aws_kms_alias" "app" {
  for_each      = var.active_keys
  name          = "alias/${var.name_prefix}-${each.key}-app"
  target_key_id = aws_kms_external_key.app[each.value].id
}

# ---------------------------------------------------------------- secret containers (empty; filled out of band)

resource "aws_secretsmanager_secret" "webhook" {
  name                    = "${var.name_prefix}/github-webhook-secret"
  description             = "GitHub App webhook secret. Readable by webhook-ingest only. Value set from the admin box."
  recovery_window_in_days = 7
  tags                    = { "shrincs:role" = "webhook-ingest" }
}

resource "aws_secretsmanager_secret" "internal_hmac" {
  name                    = "${var.name_prefix}/internal-events-hmac"
  description             = "HMAC key for /internal/events and internal quota endpoints. Same value is placed on the web host out of band."
  recovery_window_in_days = 7
  tags                    = { "shrincs:role" = "hygiene" }
}

# ---------------------------------------------------------------- audit bucket (webhook payloads, dedup)

resource "aws_s3_bucket" "audit" {
  bucket = "${var.name_prefix}-webhook-audit-${local.account_id}"
  tags   = { "shrincs:role" = "webhook-ingest" }
}

resource "aws_s3_bucket_public_access_block" "audit" {
  bucket                  = aws_s3_bucket.audit.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "audit" {
  bucket = aws_s3_bucket.audit.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "audit" {
  bucket = aws_s3_bucket.audit.id
  rule {
    id     = "audit-1y"
    status = "Enabled"
    filter {
      prefix = "audit/"
    }
    expiration {
      days = var.audit_retention_days
    }
  }
}

# ---------------------------------------------------------------- Discussion-creation token bucket

resource "aws_sqs_queue" "discussions" {
  name                       = "${var.name_prefix}-discussions"
  visibility_timeout_seconds = 180
  sqs_managed_sse_enabled    = true
}

# ---------------------------------------------------------------- Lambda plumbing

data "aws_iam_policy_document" "lambda_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "fn" {
  for_each           = local.fn_names
  name               = "${var.name_prefix}-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
  tags               = { "shrincs:role" = each.key }
}

resource "aws_iam_role" "broker" {
  for_each           = local.brokers
  name               = "${var.name_prefix}-broker-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
  tags               = { "shrincs:role" = "broker" }
}

resource "aws_cloudwatch_log_group" "fn" {
  for_each          = local.fn_names
  name              = "/aws/lambda/${var.name_prefix}-${each.key}"
  retention_in_days = var.lambda_log_retention_days
}

resource "aws_cloudwatch_log_group" "broker" {
  for_each          = local.brokers
  name              = "/aws/lambda/${var.name_prefix}-broker-${each.key}"
  retention_in_days = var.lambda_log_retention_days
}

resource "aws_iam_role_policy" "broker" {
  for_each = local.brokers
  name     = "broker"
  role     = aws_iam_role.broker[each.key].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "SignWithOwnAppKeyOnly"
        Effect   = "Allow"
        Action   = ["kms:Sign", "kms:DescribeKey"]
        Resource = [for k, key in aws_kms_external_key.app : key.arn if var.app_keys[k].app == each.value.app]
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "${aws_cloudwatch_log_group.broker[each.key].arn}:*"
      }
    ]
  })
}

resource "aws_lambda_function" "broker" {
  for_each         = local.brokers
  function_name    = "${var.name_prefix}-broker-${each.key}"
  role             = aws_iam_role.broker[each.key].arn
  filename         = var.lambda_zips["broker"]
  source_code_hash = filebase64sha256(var.lambda_zips["broker"])
  handler          = "index.handler" # UNVERIFIED
  runtime          = var.lambda_runtime
  architectures    = ["arm64"]
  memory_size      = 256
  timeout          = 30
  environment {
    variables = {
      BROKER_NAME         = each.key
      BROKER_MODE         = each.value.mode
      APP                 = each.value.app
      APP_KEY_ALIAS       = aws_kms_alias.app[each.value.app].name
      FIXED_PERMISSIONS   = jsonencode(each.value.permissions)
      REPOSITORY          = var.content_repo
      PLATFORM_REPO       = var.platform_repo
      TOKEN_CACHE_SECONDS = tostring(var.token_cache_seconds)
      # App IDs and installation IDs are not secret; they are set via SSM parameters by the owner after registration.
    }
  }
  depends_on = [aws_cloudwatch_log_group.broker]
  tags       = { "shrincs:role" = "broker" }
}

# Each broker's resource policy allows exactly one caller role.
resource "aws_lambda_permission" "broker_caller" {
  for_each      = local.brokers
  statement_id  = "only-caller"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.broker[each.key].function_name
  principal     = each.value.caller
}

# ---------------------------------------------------------------- webhook-ingest, hygiene, merge-queue, reconciler

resource "aws_iam_role_policy" "webhook_ingest" {
  name = "webhook-ingest"
  role = aws_iam_role.fn["webhook-ingest"].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Sid = "Secrets", Effect = "Allow", Action = "secretsmanager:GetSecretValue", Resource = [aws_secretsmanager_secret.webhook.arn, aws_secretsmanager_secret.internal_hmac.arn] },
      { Sid = "Queues", Effect = "Allow", Action = "sqs:SendMessage", Resource = [var.jobs_queue_arn, var.orchestrator_events_queue_arn] },
      { Sid = "AuditDedup", Effect = "Allow", Action = "s3:PutObject", Resource = "${aws_s3_bucket.audit.arn}/audit/*" },
      { Sid = "FanOut", Effect = "Allow", Action = "lambda:InvokeFunction", Resource = [aws_lambda_function.fn["hygiene"].arn, aws_lambda_function.fn["merge-queue"].arn] },
      { Effect = "Allow", Action = ["logs:CreateLogStream", "logs:PutLogEvents"], Resource = "${aws_cloudwatch_log_group.fn["webhook-ingest"].arn}:*" }
    ]
  })
}

resource "aws_iam_role_policy" "hygiene" {
  name = "hygiene"
  role = aws_iam_role.fn["hygiene"].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Sid = "BrokerHygieneOnly", Effect = "Allow", Action = "lambda:InvokeFunction", Resource = aws_lambda_function.broker["hygiene"].arn },
      { Sid = "EventHmac", Effect = "Allow", Action = "secretsmanager:GetSecretValue", Resource = aws_secretsmanager_secret.internal_hmac.arn },
      { Sid = "DiscussionBucket", Effect = "Allow", Action = ["sqs:SendMessage", "sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"], Resource = aws_sqs_queue.discussions.arn },
      { Effect = "Allow", Action = ["logs:CreateLogStream", "logs:PutLogEvents"], Resource = "${aws_cloudwatch_log_group.fn["hygiene"].arn}:*" }
    ]
  })
}

resource "aws_iam_role_policy" "merge_queue" {
  name = "merge-queue"
  role = aws_iam_role.fn["merge-queue"].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Sid = "BrokerMergeOnly", Effect = "Allow", Action = "lambda:InvokeFunction", Resource = aws_lambda_function.broker["merge"].arn },
      { Effect = "Allow", Action = ["logs:CreateLogStream", "logs:PutLogEvents"], Resource = "${aws_cloudwatch_log_group.fn["merge-queue"].arn}:*" }
    ]
  })
}

resource "aws_iam_role_policy" "reconciler" {
  name = "reconciler"
  role = aws_iam_role.fn["reconciler"].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Sid = "BrokerReconcilerOnly", Effect = "Allow", Action = "lambda:InvokeFunction", Resource = aws_lambda_function.broker["reconciler"].arn },
      { Effect = "Allow", Action = ["logs:CreateLogStream", "logs:PutLogEvents"], Resource = "${aws_cloudwatch_log_group.fn["reconciler"].arn}:*" }
    ]
  })
}

resource "aws_lambda_function" "fn" {
  for_each         = local.fn_names
  function_name    = "${var.name_prefix}-${each.key}"
  role             = aws_iam_role.fn[each.key].arn
  filename         = var.lambda_zips[each.key]
  source_code_hash = filebase64sha256(var.lambda_zips[each.key])
  handler          = "index.handler" # UNVERIFIED
  runtime          = var.lambda_runtime
  architectures    = ["arm64"]
  memory_size      = 256 # UNVERIFIED
  timeout          = each.key == "merge-queue" ? 120 : 30 # UNVERIFIED
  reserved_concurrent_executions = lookup({
    "webhook-ingest" = var.webhook_reserved_concurrency
    "merge-queue"    = 1
    reconciler       = 1
  }, each.key, -1)

  environment {
    variables = {
      CONTENT_REPO                  = var.content_repo
      PLATFORM_REPO                 = var.platform_repo
      TASK_API_BASE                 = var.task_api_base
      WEBHOOK_SECRET_ARN            = aws_secretsmanager_secret.webhook.arn
      INTERNAL_HMAC_SECRET_ARN      = aws_secretsmanager_secret.internal_hmac.arn
      MAX_BODY_BYTES                = tostring(var.webhook_max_body_bytes)
      JOBS_QUEUE_URL                = var.jobs_queue_url
      ORCHESTRATOR_EVENTS_QUEUE_URL = var.orchestrator_events_queue_url
      AUDIT_BUCKET                  = aws_s3_bucket.audit.bucket
      DISCUSSIONS_QUEUE_URL         = aws_sqs_queue.discussions.url
      DISCUSSION_RATE_PER_MINUTE    = tostring(var.discussion_rate_per_minute)
      DISCUSSION_RATE_PER_HOUR      = tostring(var.discussion_rate_per_hour)
      BOT_SENDER_LOGINS             = join(",", var.bot_sender_logins)
      HYGIENE_FUNCTION              = "${var.name_prefix}-hygiene"
      MERGE_QUEUE_FUNCTION          = "${var.name_prefix}-merge-queue"
      BROKER_FUNCTION               = lookup({ hygiene = "${var.name_prefix}-broker-hygiene", "merge-queue" = "${var.name_prefix}-broker-merge", reconciler = "${var.name_prefix}-broker-reconciler" }, each.key, "")
    }
  }

  depends_on = [aws_cloudwatch_log_group.fn]
  tags       = { "shrincs:role" = each.key }
}

# Public, unauthenticated at the AWS layer; HMAC is verified in code before any write.
# The URL is deliberately NOT exported as an output (03 §2.3 D step 1). Read it with
# `aws lambda get-function-url-config` when registering the App webhook.
resource "aws_lambda_function_url" "webhook" {
  function_name      = aws_lambda_function.fn["webhook-ingest"].function_name
  authorization_type = "NONE"
}

resource "aws_lambda_event_source_mapping" "discussions" {
  event_source_arn = aws_sqs_queue.discussions.arn
  function_name    = aws_lambda_function.fn["hygiene"].arn
  batch_size       = 1
  scaling_config {
    maximum_concurrency = 2 # SQS minimum; the per-minute/per-hour bucket is enforced in code
  }
}

resource "aws_cloudwatch_event_rule" "merge_queue" {
  name                = "${var.name_prefix}-merge-queue"
  schedule_expression = var.merge_queue_schedule
}

resource "aws_cloudwatch_event_rule" "reconciler" {
  name                = "${var.name_prefix}-reconciler"
  schedule_expression = var.reconciler_schedule
}

resource "aws_cloudwatch_event_target" "scheduled" {
  for_each = {
    "merge-queue" = aws_cloudwatch_event_rule.merge_queue.name
    reconciler    = aws_cloudwatch_event_rule.reconciler.name
  }
  rule = each.value
  arn  = aws_lambda_function.fn[each.key].arn
}

resource "aws_lambda_permission" "scheduled" {
  for_each = {
    "merge-queue" = aws_cloudwatch_event_rule.merge_queue.arn
    reconciler    = aws_cloudwatch_event_rule.reconciler.arn
  }
  statement_id  = "events-schedule"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.fn[each.key].function_name
  principal     = "events.amazonaws.com"
  source_arn    = each.value
}
