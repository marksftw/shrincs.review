# Mail root (ADR 5083). No secret values. forward_to is personal: it goes only in mail.tfvars (gitignored).

variable "account_id" {
  type    = string
  default = "097610387654"
}

variable "region" {
  description = "SES inbound region (the apex MX points at inbound-smtp.us-east-1.amazonaws.com)."
  type        = string
  default     = "us-east-1"
}

variable "name_prefix" {
  type    = string
  default = "shrincs-review"
}

variable "mail_domain" {
  description = "The SES domain identity (Easy DKIM, verified by the operator outside OpenTofu)."
  type        = string
  default     = "shrincs.review"
}

# ---------------------------------------------------------------- operator-created SES receiving (imported)

variable "receipt_rule_set_name" {
  description = "Operator-created receipt rule set (the active one). Imported, never recreated."
  type        = string
  default     = "shrincs-review-inbound"
}

variable "mail_bucket_name" {
  description = "Operator-created bucket the receipt rule's S3 action writes to. null = shrincs-review-mail-<account_id>."
  type        = string
  default     = null
}

variable "mail_object_prefix" {
  description = "Object key prefix of the receipt rule's S3 action (`aws ses describe-active-receipt-rule-set`); \"\" = none."
  type        = string
  default     = ""
  validation {
    condition     = can(regex("^[A-Za-z0-9!_.*'()/-]*$", var.mail_object_prefix))
    error_message = "mail_object_prefix has unexpected characters."
  }
}

variable "mail_kms_key_arn" {
  description = "KMS key the S3 action encrypts with, if any (the rule's S3 action KmsKeyArn). \"\" = SSE-S3 / no KMS grant."
  type        = string
  default     = ""
}

variable "inbound_topic_name" {
  description = "Operator-created SNS topic the receipt rule notifies. The forwarder subscribes to it; the existing email subscription is left alone."
  type        = string
  default     = "shrincs-review-mail-inbound"
}

# ---------------------------------------------------------------- forwarder

variable "forward_from" {
  description = "From and envelope sender of forwarded mail. In mail_domain, so Easy DKIM aligns for DMARC."
  type        = string
  default     = "forwarder@shrincs.review"
}

variable "forward_to" {
  description = "Where forwarded mail goes (the owner's own mailbox). NO default: never commit it; set it in mail.tfvars."
  type        = string
  validation {
    condition     = can(regex("^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+$", var.forward_to)) && !can(regex("[@.]shrincs\\.review$", lower(var.forward_to)))
    error_message = "forward_to must be a plain address outside shrincs.review (an address inside the domain loops back through SES inbound)."
  }
}

variable "max_raw_bytes" {
  description = "Largest forwarded message (SES SendRawEmail limit 10 MB). Bigger ones become a notice with the S3 location."
  type        = number
  default     = 10000000
}

variable "lambda_dist_dir" {
  description = "Directory with mail-forwarder.zip, relative to infra/envs/mail (repo-root dist/lambda; `bun run package`)."
  type        = string
  default     = "../../../dist/lambda"
}

variable "lambda_log_retention_days" {
  type    = number
  default = 30
}

variable "alarm_topic_arn" {
  description = "SNS topic for a forwarder Errors alarm (e.g. the envs/prod alerts topic arn:aws:sns:us-east-1:<account>:shrincs-review-alerts). \"\" = no alarm."
  type        = string
  default     = ""
}
