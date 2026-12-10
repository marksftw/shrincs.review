variable "name_prefix" {
  type = string
}

variable "alert_email" {
  description = "SNS email subscription; the owner confirms it (03 §5.1 actions 2 and 12)."
  type        = string
}

variable "lambda_function_names" {
  description = "Functions that get an Errors alarm."
  type        = list(string)
}

variable "webhook_function_name" {
  type = string
}

variable "orchestrator_function_name" {
  type = string
}

variable "sqs_queue_names" {
  description = "Queues that get an age-of-oldest-message alarm."
  type        = list(string)
}

variable "health_check_ids" {
  type = map(string)
}

variable "artifacts_distribution_id" {
  type = string
}

variable "max_running_vms" {
  type    = number
  default = 4
}

variable "max_vm_age_minutes" {
  description = "Longest job timeout (90 min) plus margin."
  type        = number
  default     = 105 # UNVERIFIED: margin not in spec
}

variable "max_orchestrator_passes_per_day" {
  type    = number
  default = 48
}

variable "sqs_max_age_seconds" {
  type    = number
  default = 900 # UNVERIFIED
}

variable "logs_ingested_bytes_per_day" {
  type    = number
  default = 5368709120 # 5 GiB/day. UNVERIFIED: threshold not in spec
}

variable "artifacts_bytes_downloaded_per_day" {
  type    = number
  default = 53687091200 # 50 GiB/day. UNVERIFIED: threshold not in spec
}

variable "llm_monthly_cap_usd" {
  description = "Combined LLM cap is $1,000/month (Q-K6). AWS Budgets sees only the Bedrock share."
  type        = number
  default     = 1000
}
