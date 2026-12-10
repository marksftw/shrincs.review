variable "name_prefix" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "subnet_id" {
  description = "Public subnet in the main VPC."
  type        = string
}

variable "vpc_resolver_cidr" {
  type = string
}

variable "client_security_group_id" {
  description = "Orchestrator SG allowed to reach the proxy on the listen port (03 §3.2: 3128 from the orchestrator SG)."
  type        = string
}

variable "client_cidr" {
  description = "Orchestrator subnet CIDR, used in the proxy's own source ACL."
  type        = string
}

variable "ami_id" {
  description = "Ubuntu 26.04 arm64 AMI with squid installed (bake definition: infra/images/web is reused or a variant). No default."
  type        = string
}

variable "instance_type" {
  description = "03 §2.3 C, §2.3 H."
  type        = string
  default     = "t4g.nano"
}

variable "root_volume_gib" {
  description = "03 §2.3 H: 8 GiB."
  type        = number
  default     = 8
}

variable "listen_port" {
  type    = number
  default = 3128
}

variable "extra_allowed_domains" {
  description = "Additions to allowlist.txt. Changes go through a CODEOWNERS-reviewed infra PR."
  type        = list(string)
  default     = []
}
