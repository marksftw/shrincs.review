variable "account_id" {
  description = "Target account (03 §1.1). A dedicated member account in o-tgrpltm4zn is preferred (Q-I1)."
  type        = string
  default     = "097610387654" # UNVERIFIED: operator confirms the account (changes if a dedicated member account is used)
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "state_bucket_name" {
  description = "Defaults to shrincs-review-tofu-state-<account_id>. Must equal the bucket in envs/prod/backend.tf."
  type        = string
  default     = null
}

variable "trail_bucket_name" {
  description = "Defaults to shrincs-review-cloudtrail-<account_id>."
  type        = string
  default     = null
}

variable "trail_lock_days" {
  description = "CloudTrail bucket Object Lock in COMPLIANCE mode (03 §2.3 G: for example 90 days)."
  type        = number
  default     = 90
}

variable "monthly_budget_usd" {
  description = "Owner sets the amount (03 §5.1 action 2)."
  type        = number
  default     = 1000 # UNVERIFIED: amount is an owner decision
}

variable "budget_alert_thresholds_usd" {
  description = "03 §2.3 H: alerts at $200, $500 and $1,000 a month."
  type        = list(number)
  default     = [200, 500, 1000]
}

variable "alert_email" {
  description = "Budget alert address (03 §5.1 action 12). No default."
  type        = string
}
