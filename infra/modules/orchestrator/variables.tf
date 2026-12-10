variable "name_prefix" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "subnet_id" {
  description = "Private orchestrator subnet (no internet route)."
  type        = string
}

variable "proxy_security_group_id" {
  type = string
}

variable "proxy_url" {
  description = "HTTPS proxy URL (egress-proxy output)."
  type        = string
}

variable "proxy_port" {
  type    = number
  default = 3128
}

variable "broker_orchestrator_arn" {
  type = string
}

variable "content_repo" {
  type = string
}

variable "platform_repo" {
  type = string
}

variable "task_api_base" {
  type    = string
  default = "https://shrincs.review"
}

variable "schedule_enabled" {
  description = "Kill switch (03 §2.3 C, REQ-816): false disables the hourly schedule and event passes."
  type        = bool
  default     = true
}

variable "schedule_expression" {
  description = "Hourly pass (C27, REQ-801)."
  type        = string
  default     = "rate(1 hour)"
}

variable "event_debounce_minutes" {
  description = "At most 1 event pass per 30 minutes (03 §2.3 C)."
  type        = number
  default     = 30
}

variable "max_event_passes_per_day" {
  type    = number
  default = 24
}

variable "max_total_passes_per_day" {
  type    = number
  default = 48
}

variable "executor_caps" {
  description = "Per-run action caps for the non-LLM policy executor (03 §2.3 C; 01 REQ-812)."
  type = object({
    label_ops                 = number
    reassignments             = number
    batched_prs               = number
    open_pr_pause_threshold   = number
    intake_discussion_labels  = number
    per_pass_soft_ceiling_usd = number
    daily_llm_allowance_usd   = number
    approval_rate_floor       = number
    approval_rate_min_sample  = number
    approval_rate_window_days = number
  })
  default = {
    label_ops                 = 50
    reassignments             = 20
    batched_prs               = 2
    open_pr_pause_threshold   = 10
    intake_discussion_labels  = 25
    per_pass_soft_ceiling_usd = 2.00
    daily_llm_allowance_usd   = 33
    approval_rate_floor       = 0.5
    approval_rate_min_sample  = 20
    approval_rate_window_days = 14
  }
}

variable "bedrock_model_arns" {
  description = "Approved Bedrock model ARNs for bedrock:InvokeModel. Empty = no Bedrock access."
  type        = list(string)
  default     = [] # UNVERIFIED: the spec does not list model IDs
}

variable "lambda_zips" {
  type = map(string)
  default = {
    orchestrator           = "../../lambdas/dist/orchestrator.zip"         # UNVERIFIED: no source yet
    "orchestrator-trigger" = "../../lambdas/dist/orchestrator-trigger.zip" # UNVERIFIED: no source yet
  }
}

variable "lambda_runtime" {
  type    = string
  default = "nodejs22.x"
}

variable "lambda_log_retention_days" {
  type    = number
  default = 30
}

variable "enable_batch_vm" {
  description = "Optional ephemeral t4g.small for >15-minute sweeps (03 §2.3 C)."
  type        = bool
  default     = false
}

variable "batch_vm_ami_id" {
  type    = string
  default = ""
}

variable "batch_vm_instance_type" {
  type    = string
  default = "t4g.small"
}
