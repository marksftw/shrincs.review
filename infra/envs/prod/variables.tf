# No secret values here. Secrets are empty containers filled out of band from the admin box.

variable "account_id" {
  type    = string
  default = "097610387654" # UNVERIFIED: changes if a dedicated member account is used (Q-I1)
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "name_prefix" {
  type    = string
  default = "shrincs-review"
}

variable "content_repo" {
  description = "CONTENT_REPO (03 §2.3 D). The only place the repository slug is written."
  type        = string
  default     = "shrincs-review/shrincs.review"
}

variable "platform_repo" {
  description = "PLATFORM_REPO (03 §2.3 D)."
  type        = string
  default     = "shrincs-review/shrincs.review"
}

variable "zone_id" {
  description = "Existing shrincs.review hosted zone (03 §1.5)."
  type        = string
  default     = "Z05318173R0IA1CU2LA1P"
}

variable "alert_email" {
  description = "Owner-chosen alert and CAA iodef address (03 §5.1 action 12). No default."
  type        = string
}

variable "web_ami_id" {
  type = string
}

variable "proxy_ami_id" {
  type = string
}

variable "runner_ami_id" {
  type = string
}

variable "budget_hard_ceiling_usd" {
  type    = number
  default = 1000 # UNVERIFIED: owner sets the hard ceiling (03 §2.3 H)
}

variable "prelaunch" {
  description = "true until the phase 5b public flip (C32)."
  type        = bool
  default     = true
}

variable "cutover_enabled" {
  description = "Phase 3 DNS cutover."
  type        = bool
  default     = false
}

variable "orchestrator_enabled" {
  description = "Orchestrator kill switch (03 §2.3 C)."
  type        = bool
  default     = true
}

variable "enable_github" {
  description = "Apply modules/github (rulesets, labels) by hand with the admin App."
  type        = bool
  default     = false
}

variable "bot_app_id" {
  description = "shrincs-review-bot App ID (not secret; known after registration)."
  type        = number
  default     = 0
}

variable "orchestrator_app_id" {
  type    = number
  default = 0
}
