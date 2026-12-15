terraform {
  # Same OpenTofu and provider pins as envs/prod (ADR 5083: separate root, own state key).
  required_version = ">= 1.13.0, < 1.14.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 6.75.0"
    }
  }
}

provider "aws" {
  region              = var.region
  allowed_account_ids = [var.account_id]
  default_tags {
    tags = { project = "shrincs-review" }
  }
}
