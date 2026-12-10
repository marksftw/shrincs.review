# No secret values here. Secrets are empty containers filled out of band from the admin box.

variable "account_id" {
  type    = string
  default = "097610387654" # UNVERIFIED: operator confirms; changes if a dedicated member account is used (Q-I1)
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "name_prefix" {
  type    = string
  default = "shrincs-review"
}

# ---------------------------------------------------------------- repositories (ADR 0001: configuration)

variable "content_repo" {
  description = "CONTENT_REPO (03 §2.3 D). The only place the repository slug is written."
  type        = string
  default     = "shrincsnet/shrincs.review"
}

variable "platform_repo" {
  description = "PLATFORM_REPO (03 §2.3 D)."
  type        = string
  default     = "shrincsnet/shrincs.review"
}

variable "github_owner" {
  description = "GitHub organization (owner decision: shrincsnet)."
  type        = string
  default     = "shrincsnet"
}

# ---------------------------------------------------------------- hostnames (owner decision; ADR 5003)

variable "zone_name" {
  description = "Existing Route 53 public zone, read with a data source and never managed here."
  type        = string
  default     = "shrincs.review"
}

variable "site_hostnames" {
  description = "Names the site distribution serves; the first is canonical (SITE_ORIGIN, TASK_API_BASE). With launch = false it must not contain the apex or www."
  type        = list(string)
  default     = ["staging.shrincs.review"]
  validation {
    condition     = length(var.site_hostnames) > 0
    error_message = "site_hostnames needs at least one name."
  }
}

variable "artifacts_hostname" {
  description = "Cookie-less host for untrusted job logs."
  type        = string
  default     = "artifacts.shrincs.review"
}

variable "launch" {
  description = "false: no record at the apex or www is created or changed. true: apex + www (www -> apex redirect), apex CAA, DMARC and null MX."
  type        = bool
  default     = false
}

variable "enable_prelaunch_brokers" {
  description = "true until the phase 5b public flip (C32): broker-webhost and broker-deployer exist (contents:read on the private repo)."
  type        = bool
  default     = true
}

# ---------------------------------------------------------------- feature switches (a first deploy omits these)

variable "enable_runner_fleet" {
  type    = bool
  default = false
}

variable "enable_orchestrator" {
  type    = bool
  default = false
}

variable "enable_github" {
  description = "Apply modules/github (rulesets, labels) by hand with the offline admin App."
  type        = bool
  default     = false
}

variable "github_admin_app_id" {
  description = "Offline-key shrincs-review-admin App ID (enable_github sessions only)."
  type        = string
  default     = ""
}

variable "github_admin_installation_id" {
  type    = string
  default = ""
}

variable "github_admin_app_pem_file" {
  description = "Path (tmpfs) of the admin App private key for an enable_github session. A path, not the key."
  type        = string
  default     = ""
}

# ---------------------------------------------------------------- operator values

variable "alert_email" {
  description = "Owner-chosen alert address (03 §5.1 action 12). No default."
  type        = string
}

variable "caa_iodef_email" {
  description = "CAA iodef address. null = alert_email."
  type        = string
  default     = null
}

variable "ubuntu_ami_id" {
  description = "Override for the stock Ubuntu 24.04 LTS arm64 AMI used by the API host and the egress proxy. Empty = newest Canonical (owner 099720109477) image."
  type        = string
  default     = ""
}

variable "runner_ami_id" {
  description = "Baked runner AMI (infra/images/runner). Required when enable_runner_fleet = true."
  type        = string
  default     = ""
}

variable "api_release_version" {
  description = "API host release version: s3://<artifacts bucket>/releases/api-host/<version>.tar.gz."
  type        = string
}

variable "api_release_sha256" {
  description = "sha256 of that tarball (lower-case hex)."
  type        = string
}

variable "api_port" {
  type    = number
  default = 8080
}

variable "vpc_origin_service_sg_id" {
  description = "CloudFront-VPCOrigins-Service-SG ID, known after the first apply (see infra/README.md)."
  type        = string
  default     = ""
}

variable "github_login_client_id" {
  description = "OAuth client ID of shrincs-review-login (not secret)."
  type        = string
  default     = ""
}

variable "bot_app_id" {
  description = "shrincs-review-bot App ID (not secret; known after registration)."
  type        = string
  default     = ""
}

variable "bot_installation_id" {
  type    = string
  default = ""
}

variable "orchestrator_app_id" {
  type    = string
  default = ""
}

variable "orchestrator_installation_id" {
  type    = string
  default = ""
}

variable "orchestrator_providers" {
  description = "Model providers for the orchestrator (owner decision: Bedrock only today)."
  type        = list(string)
  default     = ["bedrock"]
}

variable "budget_hard_ceiling_usd" {
  type    = number
  default = 1000 # UNVERIFIED: amount is an owner decision (03 §2.3 H)
}

variable "lambda_dist_dir" {
  description = "Directory with <function>.zip for every Lambda, relative to infra/envs/prod (repo-root dist/lambda)."
  type        = string
  default     = "../../../dist/lambda"
}

variable "site_attestation_workflow" {
  description = "Workflow file (in platform_repo) whose artifact attestation the site deployer requires."
  type        = string
  default     = ".github/workflows/site.yml"
}

variable "api_subnet_az" {
  description = "AZ of the private API subnet. CloudFront VPC origins are not available in every AZ ID; the operator checks the AZ ID (`aws ec2 describe-availability-zones --query 'AvailabilityZones[].[ZoneName,ZoneId]'`) against the VPC-origin documentation before the first apply. Changing it replaces the subnet and the API host."
  type        = string
  default     = "us-east-1a"
}

# Exact apt pins (noble-updates). Override in tfvars when Ubuntu publishes a new revision.
variable "api_apt_packages" {
  description = "API host apt pins, name => exact version."
  type        = map(string)
  default = {
    sqlite3 = "3.45.1-1ubuntu2.12"     # verified 2026-12-10: operator, ports.ubuntu.com noble-updates/noble-security arm64 Packages indexes
    zstd    = "1.5.5+dfsg2-2ubuntu0.1" # verified 2026-12-10: operator, ports.ubuntu.com noble-updates/noble-security arm64 Packages indexes
  }
}

variable "proxy_apt_packages" {
  description = "Egress proxy apt pins, name => exact version."
  type        = map(string)
  default = {
    squid = "6.14-0ubuntu0.24.04.5" # verified 2026-12-10: operator, ports.ubuntu.com noble-updates/noble-security arm64 Packages indexes
  }
}

variable "bot_sender_ids" {
  description = "Optional numeric user IDs of shrincs-review-bot[bot] and shrincs-review-orchestrator[bot] (webhook-ingest BOT_SENDER_IDS)."
  type        = list(string)
  default     = []
}

variable "min_site_sha" {
  description = "Optional floor for the deployed site commit (site-deployer MIN_SITE_SHA); empty leaves it unset."
  type        = string
  default     = ""
}
