variable "name_prefix" {
  type = string
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "vpc_id" {
  type = string
}

variable "subnet_id" {
  description = "Public subnet for the API host."
  type        = string
}

variable "vpc_resolver_cidr" {
  description = "VPC resolver /32 for outbound DNS (03 §2.3 A: 53 to the VPC resolver)."
  type        = string
}

variable "ami_id" {
  description = "Web host AMI baked by infra/images/web (Ubuntu 26.04 LTS arm64). No default: set per bake."
  type        = string
}

variable "instance_type" {
  description = "API host type (03 §2.3 A, REQ-1321)."
  type        = string
  default     = "t4g.medium"
}

variable "root_volume_gib" {
  description = "Encrypted gp3 root volume size (03 §2.3 A)."
  type        = number
  default     = 64
}

variable "zone_id" {
  description = "Existing Route 53 hosted zone for the apex domain (used for ACM DNS validation)."
  type        = string
}

variable "apex_domain" {
  type    = string
  default = "shrincs.review"
}

variable "origin_hostname" {
  description = "Hostname CloudFront uses to reach the API host over TLS. Must resolve to the host's EIP."
  type        = string
  default     = "origin.shrincs.review" # UNVERIFIED: the spec does not name the origin hostname
}

variable "distributions" {
  description = "CloudFront distributions serving the site. prod is cut over in phase 3; staging is verified first (03 §2.3 F step 1)."
  type = map(object({
    aliases          = list(string)
    site_origin_path = string
  }))
  default = {
    prod = {
      aliases          = ["shrincs.review", "www.shrincs.review"]
      site_origin_path = "/site"
    }
    staging = {
      aliases          = ["staging.shrincs.review"]
      site_origin_path = "/staging-site" # UNVERIFIED: the spec does not say where staging static files live
    }
  }
}

variable "artifacts_domain" {
  description = "Cookie-less origin for untrusted job logs (03 §2.3 A, G)."
  type        = string
  default     = "artifacts.shrincs.review"
}

variable "log_retention_days" {
  description = "Caddy and task API logs contain IPs: 30-day retention (03 §2.3 G, REQ-1318)."
  type        = number
  default     = 30
}

variable "artifact_log_retention_days" {
  description = "Public job logs retained 180 days (03 §6 Q-I13)."
  type        = number
  default     = 180
}

variable "wal_retention_days" {
  description = "Litestream WAL prefix: versioned, non-locked 7-day lifecycle (03 §2.3 G)."
  type        = number
  default     = 7
}

variable "snapshot_lock_days" {
  description = "Object Lock Governance retention for the 15-minute VACUUM INTO snapshots (03 §2.3 G)."
  type        = number
  default     = 30
}

variable "ebs_snapshot_keep" {
  description = "DLM daily snapshots kept (03 §2.3 G)."
  type        = number
  default     = 7
}

variable "prelaunch" {
  description = "Pre-launch (C32): the host may invoke broker-webhost for contents:read. Set false after the phase 5b public flip."
  type        = bool
  default     = true
}

variable "broker_webhost_arn" {
  description = "ARN of broker-webhost (only used while prelaunch = true)."
  type        = string
  default     = ""
}

variable "price_class" {
  type    = string
  default = "PriceClass_100" # UNVERIFIED: price class not in spec
}
