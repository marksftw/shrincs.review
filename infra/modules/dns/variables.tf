variable "zone_id" {
  description = "Existing public hosted zone for the apex (03 §1.5), read with a data source in the root. Never managed."
  type        = string
}

variable "apex_domain" {
  type    = string
  default = "shrincs.review"
}

variable "launch" {
  description = "false: no record at the apex or www is created or changed. true: apex alias, www CNAME, apex CAA and _dmarc. Mail records (MX, DKIM, SPF) are never managed (ADR 5081)."
  type        = bool
  default     = false
}

variable "site_hostnames" {
  description = "Names served by the site distribution. The apex and www are only handled through `launch`."
  type        = list(string)
}

variable "artifacts_hostname" {
  type = string
}

variable "cloudfront_zone_id" {
  description = "Hosted zone ID used by CloudFront alias targets (web-host output)."
  type        = string
}

variable "site_distribution_domain" {
  type = string
}

variable "artifacts_distribution_domain" {
  type = string
}

variable "caa_iodef_email" {
  description = "CAA iodef address (owner action 12). Empty = no iodef record."
  type        = string
  default     = ""
}

variable "dmarc_rua_email" {
  description = "DMARC aggregate-report address (rua). Empty = no rua tag. An address in the apex domain needs no external-destination record."
  type        = string
  default     = ""
}

variable "ttl" {
  type    = number
  default = 300
}

variable "health_check_hostname" {
  description = "The canonical site name."
  type        = string
}

variable "health_check_path" {
  type    = string
  default = "/healthz"
}
