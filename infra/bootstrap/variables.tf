variable "account_id" {
  description = "Target account (03 §1.1). A dedicated member account in o-tgrpltm4zn is preferred (Q-I1)."
  type        = string
  default     = "097610387654" # UNVERIFIED: changes if the dedicated member account is used
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "state_bucket_name" {
  type    = string
  default = "shrincs-review-tofu-state-097610387654" # UNVERIFIED: naming is a design choice
}

variable "trail_bucket_name" {
  type    = string
  default = "shrincs-review-cloudtrail-097610387654" # UNVERIFIED: naming is a design choice
}

variable "trail_lock_days" {
  description = "CloudTrail bucket Object Lock in COMPLIANCE mode (03 §2.3 G: for example 90 days)."
  type        = number
  default     = 90
}

variable "monthly_budget_usd" {
  description = "Owner sets the amount (03 §5.1 action 2)."
  type        = number
  default     = 1000 # UNVERIFIED: owner decision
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
