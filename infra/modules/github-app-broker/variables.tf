variable "name_prefix" {
  type = string
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "content_repo" {
  description = "owner/name of the content repo (03 §2.3 D: CONTENT_REPO)."
  type        = string
}

variable "platform_repo" {
  description = "owner/name of the platform repo (03 §2.3 D: PLATFORM_REPO)."
  type        = string
}

variable "app_keys" {
  description = "KMS keys for imported GitHub App private keys (RSA_2048, SIGN_VERIFY, no key material in IaC). Add a new entry to rotate (03 §2.3 D step 5)."
  type        = map(object({ app = string }))
  default = {
    "bot-1"          = { app = "bot" }
    "orchestrator-1" = { app = "orchestrator" }
  }
}

variable "active_keys" {
  description = "Which app_keys entry each App's alias points at. Flip this to switch the broker alias during rotation."
  type        = map(string)
  default = {
    bot          = "bot-1"
    orchestrator = "orchestrator-1"
  }
}

variable "external_callers" {
  description = "Caller role ARN for brokers whose caller lives in another module. Unused entries may be empty (backup when disabled, webhost after launch)."
  type = object({
    dispatcher   = string
    collector    = string
    orchestrator = string
    webhost      = string
    backup       = string
  })
}

variable "prelaunch" {
  description = "broker-webhost exists only pre-launch (C32); deleted at the phase 5b public flip."
  type        = bool
  default     = true
}

variable "enable_backup_broker" {
  description = "broker-backup needs a caller (the nightly git/GraphQL backup task, 03 §2.3 G), which no module defines yet."
  type        = bool
  default     = false
}

variable "token_cache_seconds" {
  description = "In-memory installation-token cache (03 §2.3 D step 3: 50 minutes)."
  type        = number
  default     = 3000
}

variable "jobs_queue_arn" {
  type = string
}

variable "jobs_queue_url" {
  type = string
}

variable "orchestrator_events_queue_arn" {
  type = string
}

variable "orchestrator_events_queue_url" {
  type = string
}

variable "task_api_base" {
  type    = string
  default = "https://shrincs.review"
}

variable "webhook_reserved_concurrency" {
  description = "03 §2.3 D webhook flow step 1: for example 20 (account limit 400)."
  type        = number
  default     = 20
}

variable "webhook_max_body_bytes" {
  description = "Reject bodies over 1 MiB before any other work (03 §2.3 D)."
  type        = number
  default     = 1048576
}

variable "discussion_rate_per_minute" {
  description = "Outbound Discussion creation token bucket (03 §2.3 D step 3)."
  type        = number
  default     = 6
}

variable "discussion_rate_per_hour" {
  type    = number
  default = 350
}

variable "merge_queue_schedule" {
  type    = string
  default = "rate(15 minutes)"
}

variable "reconciler_schedule" {
  type    = string
  default = "rate(15 minutes)"
}

variable "audit_retention_days" {
  description = "Webhook audit payloads kept 1 year (03 §6 Q-I13)."
  type        = number
  default     = 365
}

variable "bot_sender_logins" {
  description = "Self-triggered label events from these senders are dropped early (03 §2.3 D step 2)."
  type        = list(string)
  default     = ["shrincs-review-bot[bot]", "shrincs-review-orchestrator[bot]"]
}

variable "lambda_zips" {
  type = map(string)
  default = {
    "webhook-ingest" = "../../lambdas/dist/webhook-ingest.zip" # UNVERIFIED: build output path not defined yet
    hygiene          = "../../lambdas/dist/hygiene.zip"        # UNVERIFIED
    "merge-queue"    = "../../lambdas/dist/merge-queue.zip"    # UNVERIFIED
    reconciler       = "../../lambdas/dist/reconciler.zip"     # UNVERIFIED
    broker           = "../../lambdas/dist/broker.zip"         # UNVERIFIED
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
