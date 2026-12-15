variable "name_prefix" {
  type = string
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "runner_vpc_id" {
  type = string
}

variable "runner_subnet_ids" {
  type = list(string)
}

variable "runner_vpc_resolver_cidr" {
  type = string
}

variable "runner_s3_endpoint_id" {
  description = "S3 gateway endpoint in the runner VPC; uploads are locked to it with aws:SourceVpce (03 §2.3 B)."
  type        = string
}

variable "staging_bucket_name" {
  description = "Computed in the root so the network module can allow-list it before the bucket exists."
  type        = string
}

variable "results_bucket_name" {
  type = string
}

variable "artifacts_bucket_name" {
  description = "Public job-log bucket (web-host module). result-collector writes sanitized logs under logs/."
  type        = string
}

variable "artifacts_origin" {
  description = "https origin that serves the artifacts bucket's logs/ prefix (log links in check runs)."
  type        = string
}

variable "runner_ami_id" {
  description = "Runner AMI from infra/images/runner (<3 GiB base, cgroup v2 delegation verified at bake). No default."
  type        = string
}

variable "job_templates" {
  description = "One launch template per job type. role = job | checker. 03 §2.3 B (Job VM design), Q-I2, Q-I4."
  type = map(object({
    role            = string
    instance_type   = string
    timeout_minutes = number
    memory_gib      = number
    cpus            = number
    phase           = string
  }))
  default = {
    "harness-untrusted" = { role = "job", instance_type = "c7a.2xlarge", timeout_minutes = 15, memory_gib = 16, cpus = 8, phase = "MVP" }
    "crosstest"         = { role = "job", instance_type = "c7a.2xlarge", timeout_minutes = 45, memory_gib = 16, cpus = 8, phase = "LATER" }
    "lean-build"        = { role = "job", instance_type = "r7a.2xlarge", timeout_minutes = 90, memory_gib = 32, cpus = 8, phase = "LATER" }
    "rocq-build"        = { role = "job", instance_type = "r7a.2xlarge", timeout_minutes = 90, memory_gib = 32, cpus = 8, phase = "LATER" }
    # The spec does not size the checker VM; proof-class sizing is used.
    "lean-check" = { role = "checker", instance_type = "r7a.2xlarge", timeout_minutes = 90, memory_gib = 32, cpus = 8, phase = "LATER" }
    "rocq-check" = { role = "checker", instance_type = "r7a.2xlarge", timeout_minutes = 90, memory_gib = 32, cpus = 8, phase = "LATER" }
  }
}

variable "root_volume_gib" {
  description = "Runner root volume (encrypted gp3)."
  type        = number
  default     = 40 # fits the tarball, the 4 GiB loop volume and streamed SquashFS toolchains
}

# ---- caps (03 §2.3 B "Concurrency and cost caps", Q-I4) ----

variable "max_running_vms" {
  type    = number
  default = 4
}

variable "max_job_hours_per_day" {
  type    = number
  default = 40
}

variable "per_user_jobs_per_day" {
  type    = number
  default = 5
}

variable "max_consecutive_failing_heavy_builds" {
  description = "Per lease."
  type        = number
  default     = 2
}

variable "push_debounce_seconds" {
  type    = number
  default = 120
}

variable "tarball_max_mib" {
  type    = number
  default = 200
}

variable "result_max_mib" {
  type    = number
  default = 100
}

# ---- container limits (03 §2.3 B "Container limits", "Inputs & tar-bomb isolation") ----

variable "container_limits" {
  type = object({
    pids_limit        = number
    work_volume_gib   = number
    work_inodes       = number
    tmpfs_size        = string
    log_max_size      = string
    network           = string
    read_only_rootfs  = bool
    cap_drop          = string
    no_new_privileges = bool
  })
  default = {
    pids_limit        = 4096
    work_volume_gib   = 4
    work_inodes       = 200000
    tmpfs_size        = "1g"
    log_max_size      = "20m"
    network           = "none"
    read_only_rootfs  = true
    cap_drop          = "ALL"
    no_new_privileges = true
  }
}

# ---- Lambdas ----

variable "reaper_schedule" {
  type    = string
  default = "rate(5 minutes)"
}

variable "lambda_log_retention_days" {
  type    = number
  default = 30
}

variable "broker_dispatcher_function_name" {
  description = "broker-dispatcher (contents:read). The dispatcher is its only caller."
  type        = string
}

variable "broker_collector_function_name" {
  description = "broker-collector (checks:write). result-collector is its only caller."
  type        = string
}

variable "internal_hmac_secret_arn" {
  description = "Secret container for the Task API internal-endpoint HMAC key (dispatcher quota calls, 03 §2.3 A)."
  type        = string
}

variable "task_api_base" {
  description = "https://<canonical hostname>"
  type        = string
}

variable "content_repo" {
  type = string
}

variable "platform_repo" {
  type = string
}

variable "lambda_dist_dir" {
  description = "Directory holding <name>.zip for each Lambda (relative to the root module directory)."
  type        = string
}

variable "staging_retention_days" {
  type    = number
  default = 7
}

variable "results_retention_days" {
  type    = number
  default = 30
}

# ---- Budgets action (03 §2.3 H) ----

variable "budget_hard_ceiling_usd" {
  description = "Monthly hard ceiling (owner decision: $3,000, root default). At 100% of actual account spend a Budgets action denies ec2:RunInstances to the job dispatcher role only (ADR 5080)."
  type        = number
  validation {
    condition     = var.budget_hard_ceiling_usd > 0
    error_message = "budget_hard_ceiling_usd must be positive."
  }
}

variable "alert_email" {
  description = "Budgets action notification address (owner action 12)."
  type        = string
}

# ---- fleet mode (CONTRACT §1, ADR 5094) ----

variable "test_person_ids" {
  description = "Person IDs a phase 4 eligibility test message may name (dispatcher env TEST_PERSON_IDS; quarantine only). Empty: the eligibility scenario is refused (not-configured). Use a test person, never a real contributor (ADR 5094)."
  type        = list(number)
  default     = []
  validation {
    condition     = alltrue([for i in var.test_person_ids : i >= 1 && floor(i) == i])
    error_message = "test_person_ids must be positive integers."
  }
}

variable "mode" {
  description = "quarantine: the dispatcher runs only operator test messages (phase 4) and PR events are dropped; live: PR events run and test messages are dropped."
  type        = string
  default     = "quarantine"
  validation {
    condition     = contains(["quarantine", "live"], var.mode)
    error_message = "mode must be quarantine or live."
  }
}
