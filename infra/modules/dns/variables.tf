variable "zone_id" {
  description = "Existing public hosted zone for the apex (03 §1.5). Imported/read, not created."
  type        = string
}

variable "apex_domain" {
  type    = string
  default = "shrincs.review"
}

variable "cutover_enabled" {
  description = "Phase 3 switch (03 §2.3 F step 4). false = apex and www stay on the existing Squarespace records."
  type        = bool
  default     = false
}

variable "cloudfront_zone_id" {
  description = "Hosted zone ID used by CloudFront alias targets (web-host output)."
  type        = string
}

variable "prod_distribution_domain" {
  type = string
}

variable "staging_distribution_domain" {
  type = string
}

variable "artifacts_distribution_domain" {
  type = string
}

variable "origin_hostname" {
  type    = string
  default = "origin.shrincs.review" # UNVERIFIED: see web-host README
}

variable "origin_ip" {
  description = "API host EIP. Delete this record before releasing the EIP (03 §2.3 F step 7)."
  type        = string
}

variable "caa_iodef_email" {
  description = "CAA iodef address (owner action 12; spec example security@anchorwatch.com or an owner-chosen alias)."
  type        = string
}

variable "caa_letsencrypt_accounturi" {
  description = "Optional ACME accounturi lock. Leave empty unless the ACME account key is backed up (03 §2.3 F step 2)."
  type        = string
  default     = ""
}

variable "ttl" {
  type    = number
  default = 300
}

variable "health_check_path" {
  type    = string
  default = "/healthz"
}
