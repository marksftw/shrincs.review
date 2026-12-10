# observability: alarms, SNS, LLM budget, GuardDuty, Access Analyzer, CloudTrail change alerts.
# 03 §2.3 G (Monitoring, Threat detection), §2.3 H (cost-exhaustion paths), §7.3 mitigation (6).
# Threats T-09, T-10, T-28, T-30, A-10.

terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

resource "aws_sns_topic" "alerts" {
  name = "${var.name_prefix}-alerts"
}

resource "aws_sns_topic_subscription" "email" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

resource "aws_sns_topic_policy" "alerts" {
  arn = aws_sns_topic.alerts.arn
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Sid = "EventBridge", Effect = "Allow", Principal = { Service = "events.amazonaws.com" }, Action = "sns:Publish", Resource = aws_sns_topic.alerts.arn },
      { Sid = "CloudWatch", Effect = "Allow", Principal = { Service = "cloudwatch.amazonaws.com" }, Action = "sns:Publish", Resource = aws_sns_topic.alerts.arn }
    ]
  })
}

# ---------------------------------------------------------------- threat detection

resource "aws_guardduty_detector" "this" {
  enable = true
}

resource "aws_accessanalyzer_analyzer" "account" {
  analyzer_name = "${var.name_prefix}-account"
  type          = "ACCOUNT"
}

# ---------------------------------------------------------------- Lambda / SQS alarms

resource "aws_cloudwatch_metric_alarm" "lambda_errors" {
  for_each            = toset(var.lambda_function_names)
  alarm_name          = "${each.value}-errors"
  namespace           = "AWS/Lambda"
  metric_name         = "Errors"
  dimensions          = { FunctionName = each.value }
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

resource "aws_cloudwatch_metric_alarm" "webhook_throttles" {
  alarm_name          = "${var.webhook_function_name}-throttles"
  namespace           = "AWS/Lambda"
  metric_name         = "Throttles"
  dimensions          = { FunctionName = var.webhook_function_name }
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

# Signature failures: a flood or a leaked URL (T-09).
resource "aws_cloudwatch_log_metric_filter" "webhook_bad_signature" {
  name           = "${var.name_prefix}-webhook-bad-signature"
  log_group_name = "/aws/lambda/${var.webhook_function_name}"
  pattern        = "\"bad-signature\"" # UNVERIFIED: must match the outcome string webhook-ingest logs
  metric_transformation {
    name      = "WebhookBadSignature"
    namespace = "Shrincs/Webhook"
    value     = "1"
  }
}

resource "aws_cloudwatch_metric_alarm" "webhook_bad_signature" {
  alarm_name          = "${var.name_prefix}-webhook-bad-signature"
  namespace           = "Shrincs/Webhook"
  metric_name         = "WebhookBadSignature"
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 10 # UNVERIFIED
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

resource "aws_cloudwatch_metric_alarm" "sqs_age" {
  for_each            = toset(var.sqs_queue_names)
  alarm_name          = "${each.value}-oldest-message-age"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateAgeOfOldestMessage"
  dimensions          = { QueueName = each.value }
  statistic           = "Maximum"
  period              = 300
  evaluation_periods  = 1
  threshold           = var.sqs_max_age_seconds
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

resource "aws_cloudwatch_metric_alarm" "orchestrator_passes" {
  alarm_name          = "${var.name_prefix}-orchestrator-passes-per-day"
  namespace           = "AWS/Lambda"
  metric_name         = "Invocations"
  dimensions          = { FunctionName = var.orchestrator_function_name }
  statistic           = "Sum"
  period              = 86400
  evaluation_periods  = 1
  threshold           = var.max_orchestrator_passes_per_day
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

# ---------------------------------------------------------------- runner caps (metrics published by the reaper)

resource "aws_cloudwatch_metric_alarm" "running_vms_over_cap" {
  alarm_name          = "${var.name_prefix}-job-vms-over-cap"
  namespace           = "Shrincs/Runners"
  metric_name         = "RunningVMs" # UNVERIFIED: metric name is defined by the reaper implementation
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 1
  threshold           = var.max_running_vms
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

resource "aws_cloudwatch_metric_alarm" "oldest_vm" {
  alarm_name          = "${var.name_prefix}-job-vm-too-old"
  namespace           = "Shrincs/Runners"
  metric_name         = "OldestVmAgeMinutes" # UNVERIFIED
  statistic           = "Maximum"
  period              = 300
  evaluation_periods  = 1
  threshold           = var.max_vm_age_minutes
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

# ---------------------------------------------------------------- cost floods without compute (T-30)

resource "aws_cloudwatch_metric_alarm" "logs_ingested" {
  alarm_name          = "${var.name_prefix}-logs-ingested-bytes-per-day"
  namespace           = "AWS/Logs"
  metric_name         = "IncomingBytes"
  statistic           = "Sum"
  period              = 86400
  evaluation_periods  = 1
  threshold           = var.logs_ingested_bytes_per_day
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

resource "aws_cloudwatch_metric_alarm" "artifacts_bytes_out" {
  alarm_name          = "${var.name_prefix}-artifacts-bytes-downloaded-per-day"
  namespace           = "AWS/CloudFront"
  metric_name         = "BytesDownloaded"
  dimensions          = { DistributionId = var.artifacts_distribution_id, Region = "Global" }
  statistic           = "Sum"
  period              = 86400
  evaluation_periods  = 1
  threshold           = var.artifacts_bytes_downloaded_per_day
  comparison_operator = "GreaterThanThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

# ---------------------------------------------------------------- health checks

resource "aws_cloudwatch_metric_alarm" "health" {
  for_each            = var.health_check_ids
  alarm_name          = "${var.name_prefix}-healthz-${replace(each.key, ".", "-")}"
  namespace           = "AWS/Route53"
  metric_name         = "HealthCheckStatus"
  dimensions          = { HealthCheckId = each.value }
  statistic           = "Minimum"
  period              = 60
  evaluation_periods  = 3
  threshold           = 1
  comparison_operator = "LessThanThreshold"
  alarm_actions       = [aws_sns_topic.alerts.arn]
  ok_actions          = [aws_sns_topic.alerts.arn]
}

# ---------------------------------------------------------------- sensitive control-plane changes (CloudTrail)

resource "aws_cloudwatch_event_rule" "sensitive_changes" {
  name        = "${var.name_prefix}-sensitive-changes"
  description = "IAM, KMS key policy, Route 53, Route 53 Domains, CloudTrail and GuardDuty changes (03 §2.3 G)"
  event_pattern = jsonencode({
    "detail-type" = ["AWS API Call via CloudTrail"]
    detail = {
      eventSource = [
        "iam.amazonaws.com",
        "route53.amazonaws.com",
        "route53domains.amazonaws.com",
        "cloudtrail.amazonaws.com",
        "guardduty.amazonaws.com",
        "kms.amazonaws.com",
      ]
      eventName = [
        { "anything-but" = { prefix = "Get" } },
      ]
    }
  })
}

resource "aws_cloudwatch_event_target" "sensitive_changes" {
  rule = aws_cloudwatch_event_rule.sensitive_changes.name
  arn  = aws_sns_topic.alerts.arn
}

# ---------------------------------------------------------------- LLM (Bedrock share) budget

resource "aws_budgets_budget" "bedrock" {
  name         = "${var.name_prefix}-bedrock"
  budget_type  = "COST"
  limit_amount = tostring(var.llm_monthly_cap_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  cost_filter {
    name   = "Service"
    values = ["Amazon Bedrock"] # UNVERIFIED: exact Cost Explorer service name
  }

  notification {
    comparison_operator       = "GREATER_THAN"
    threshold                 = 80 # UNVERIFIED
    threshold_type            = "PERCENTAGE"
    notification_type         = "ACTUAL"
    subscriber_sns_topic_arns = [aws_sns_topic.alerts.arn]
  }

  notification {
    comparison_operator       = "GREATER_THAN"
    threshold                 = 100
    threshold_type            = "PERCENTAGE"
    notification_type         = "FORECASTED"
    subscriber_sns_topic_arns = [aws_sns_topic.alerts.arn]
  }
}
