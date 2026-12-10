# orchestrator: component C. Hourly plus debounced event passes; internet only through the egress proxy.
# 03 §2.3 C, §3.2 (orchestrator row). 01 REQ-801, REQ-812, REQ-816, REQ-817. Threats T-20, T-21, A-01, A-10.

terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

locals {
  fn_names = toset(["orchestrator", "orchestrator-trigger"])
  # Non-LLM policy executor: only triage: labels, never comments (01 §7.4, REQ-817).
  executor_policy = {
    allowed_label_prefixes = ["triage:"]
    denied_label_prefixes  = ["kind:", "state:", "sev:", "hygiene:", "gate:"]
    allow_comments         = false
    allowed_branch_prefix  = "orchestrator/"
    caps                   = var.executor_caps
  }
}

# ---------------------------------------------------------------- network: egress only to the proxy

resource "aws_security_group" "orchestrator" {
  name        = "${var.name_prefix}-orchestrator"
  description = "Orchestrator: no inbound; egress only to the egress proxy"
  vpc_id      = var.vpc_id
  tags        = { "shrincs:role" = "orchestrator" }
}

resource "aws_vpc_security_group_egress_rule" "to_proxy" {
  security_group_id            = aws_security_group.orchestrator.id
  ip_protocol                  = "tcp"
  from_port                    = var.proxy_port
  to_port                      = var.proxy_port
  referenced_security_group_id = var.proxy_security_group_id
}

# ---------------------------------------------------------------- secrets (empty containers) + executor policy

resource "aws_secretsmanager_secret" "llm" {
  for_each                = toset(["openai", "anthropic"])
  name                    = "${var.name_prefix}/orchestrator/${each.key}-api-key"
  description             = "Dedicated ${each.key} project API key with provider hard cap. Readable by the orchestrator role only. Value set from the admin box."
  recovery_window_in_days = 7
  tags                    = { "shrincs:role" = "orchestrator" }
}

resource "aws_ssm_parameter" "executor_policy" {
  name        = "/${var.name_prefix}/orchestrator/executor-policy"
  description = "Label allow-list and per-run caps for the orchestrator policy executor (not secret)."
  type        = "String"
  value       = jsonencode(local.executor_policy)
}

# ---------------------------------------------------------------- event queue + debounce state

resource "aws_sqs_queue" "events" {
  name                       = "${var.name_prefix}-orchestrator-events"
  visibility_timeout_seconds = 120
  message_retention_seconds  = 86400
  sqs_managed_sse_enabled    = true
}

resource "aws_dynamodb_table" "state" {
  name         = "${var.name_prefix}-orchestrator-state"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"
  attribute {
    name = "pk"
    type = "S"
  }
  server_side_encryption {
    enabled = true
  }
}

# ---------------------------------------------------------------- roles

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
  tags               = { "shrincs:role" = "orchestrator" }
}

resource "aws_cloudwatch_log_group" "fn" {
  for_each          = local.fn_names
  name              = "/aws/lambda/${var.name_prefix}-${each.key}"
  retention_in_days = var.lambda_log_retention_days
}

resource "aws_iam_role_policy_attachment" "vpc_access" {
  role       = aws_iam_role.fn["orchestrator"].name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

data "aws_iam_policy_document" "orchestrator" {
  statement {
    sid       = "LlmKeys"
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [for s in aws_secretsmanager_secret.llm : s.arn]
  }
  statement {
    sid       = "BrokerOrchestratorOnly"
    actions   = ["lambda:InvokeFunction"]
    resources = [var.broker_orchestrator_arn]
  }
  statement {
    sid       = "ExecutorPolicy"
    actions   = ["ssm:GetParameter"]
    resources = [aws_ssm_parameter.executor_policy.arn]
  }
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.fn["orchestrator"].arn}:*"]
  }
  dynamic "statement" {
    for_each = length(var.bedrock_model_arns) > 0 ? [1] : []
    content {
      sid       = "ApprovedBedrockModels"
      actions   = ["bedrock:InvokeModel"]
      resources = var.bedrock_model_arns
    }
  }
}

resource "aws_iam_role_policy" "orchestrator" {
  name   = "orchestrator"
  role   = aws_iam_role.fn["orchestrator"].id
  policy = data.aws_iam_policy_document.orchestrator.json
}

resource "aws_iam_role_policy" "trigger" {
  name = "orchestrator-trigger"
  role = aws_iam_role.fn["orchestrator-trigger"].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Sid = "Events", Effect = "Allow", Action = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"], Resource = aws_sqs_queue.events.arn },
      { Sid = "Debounce", Effect = "Allow", Action = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem"], Resource = aws_dynamodb_table.state.arn },
      { Sid = "StartPass", Effect = "Allow", Action = "lambda:InvokeFunction", Resource = aws_lambda_function.fn["orchestrator"].arn },
      { Sid = "KillSwitch", Effect = "Allow", Action = "ssm:GetParameter", Resource = aws_ssm_parameter.executor_policy.arn },
      { Effect = "Allow", Action = ["logs:CreateLogStream", "logs:PutLogEvents"], Resource = "${aws_cloudwatch_log_group.fn["orchestrator-trigger"].arn}:*" }
    ]
  })
}

# ---------------------------------------------------------------- functions

resource "aws_lambda_function" "fn" {
  for_each                       = local.fn_names
  function_name                  = "${var.name_prefix}-${each.key}"
  role                           = aws_iam_role.fn[each.key].arn
  filename                       = var.lambda_zips[each.key]
  source_code_hash               = filebase64sha256(var.lambda_zips[each.key])
  handler                        = "index.handler" # UNVERIFIED
  runtime                        = var.lambda_runtime
  architectures                  = ["arm64"]
  memory_size                    = each.key == "orchestrator" ? 1024 : 128 # UNVERIFIED
  timeout                        = each.key == "orchestrator" ? 900 : 30   # 15-minute pass (03 §2.3 C)
  reserved_concurrent_executions = 1

  dynamic "vpc_config" {
    for_each = each.key == "orchestrator" ? [1] : []
    content {
      subnet_ids         = [var.subnet_id]
      security_group_ids = [aws_security_group.orchestrator.id]
    }
  }

  environment {
    variables = {
      HTTPS_PROXY              = each.key == "orchestrator" ? var.proxy_url : ""
      CONTENT_REPO             = var.content_repo
      PLATFORM_REPO            = var.platform_repo
      TASK_API_BASE            = var.task_api_base
      EXECUTOR_POLICY_PARAM    = aws_ssm_parameter.executor_policy.name
      BROKER_FUNCTION          = var.broker_orchestrator_arn
      LLM_SECRET_ARNS          = jsonencode({ for k, s in aws_secretsmanager_secret.llm : k => s.arn })
      STATE_TABLE              = aws_dynamodb_table.state.name
      ORCHESTRATOR_FUNCTION    = "${var.name_prefix}-orchestrator"
      EVENT_DEBOUNCE_MINUTES   = tostring(var.event_debounce_minutes)
      MAX_EVENT_PASSES_PER_DAY = tostring(var.max_event_passes_per_day)
      MAX_TOTAL_PASSES_PER_DAY = tostring(var.max_total_passes_per_day)
      PAUSED                   = var.schedule_enabled ? "false" : "true"
    }
  }

  depends_on = [aws_cloudwatch_log_group.fn]
  tags       = { "shrincs:role" = "orchestrator" }
}

resource "aws_lambda_event_source_mapping" "events" {
  event_source_arn = aws_sqs_queue.events.arn
  function_name    = aws_lambda_function.fn["orchestrator-trigger"].arn
  batch_size       = 10
  enabled          = var.schedule_enabled
}

# ---------------------------------------------------------------- EventBridge Scheduler: hourly pass

data "aws_iam_policy_document" "scheduler_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["scheduler.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "scheduler" {
  name               = "${var.name_prefix}-orchestrator-scheduler"
  assume_role_policy = data.aws_iam_policy_document.scheduler_assume.json
}

resource "aws_iam_role_policy" "scheduler" {
  name = "invoke-orchestrator"
  role = aws_iam_role.scheduler.id
  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "lambda:InvokeFunction", Resource = aws_lambda_function.fn["orchestrator"].arn }]
  })
}

resource "aws_scheduler_schedule" "hourly" {
  name                = "${var.name_prefix}-orchestrator-hourly"
  schedule_expression = var.schedule_expression
  state               = var.schedule_enabled ? "ENABLED" : "DISABLED"
  flexible_time_window {
    mode = "OFF"
  }
  target {
    arn      = aws_lambda_function.fn["orchestrator"].arn
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ pass = "scheduled" })
  }
}

# ---------------------------------------------------------------- optional batch VM (>15-minute sweeps)

data "aws_iam_policy_document" "ec2_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "batch_vm" {
  count              = var.enable_batch_vm ? 1 : 0
  name               = "${var.name_prefix}-orchestrator-vm"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume.json
}

resource "aws_iam_role_policy" "batch_vm" {
  count  = var.enable_batch_vm ? 1 : 0
  name   = "orchestrator"
  role   = aws_iam_role.batch_vm[0].id
  policy = data.aws_iam_policy_document.orchestrator.json
}

resource "aws_iam_instance_profile" "batch_vm" {
  count = var.enable_batch_vm ? 1 : 0
  name  = "${var.name_prefix}-orchestrator-vm"
  role  = aws_iam_role.batch_vm[0].name
}

resource "aws_launch_template" "batch_vm" {
  count                                = var.enable_batch_vm ? 1 : 0
  name                                 = "${var.name_prefix}-orchestrator-vm"
  image_id                             = var.batch_vm_ami_id
  instance_type                        = var.batch_vm_instance_type
  instance_initiated_shutdown_behavior = "terminate"

  credit_specification {
    cpu_credits = "standard"
  }

  iam_instance_profile {
    arn = aws_iam_instance_profile.batch_vm[0].arn
  }

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }

  network_interfaces {
    subnet_id                   = var.subnet_id
    security_groups             = [aws_security_group.orchestrator.id]
    associate_public_ip_address = false
  }

  block_device_mappings {
    device_name = "/dev/sda1"
    ebs {
      volume_type = "gp3"
      volume_size = 16 # UNVERIFIED
      encrypted   = true
    }
  }

  tag_specifications {
    resource_type = "instance"
    tags          = { "shrincs:role" = "orchestrator" }
  }
}
