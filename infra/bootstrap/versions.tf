terraform {
  # S3 native locking (`use_lockfile`) needs OpenTofu >= 1.10.
  required_version = ">= 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 6.20.0" # UNVERIFIED: exact version chosen without registry access; pin with hashes in .terraform.lock.hcl
    }
  }

  # Bootstrap starts with local state (the bucket doesn't exist yet). After the first apply, uncomment
  # and run `tofu init -migrate-state` so the bootstrap state also lives in the versioned bucket.
  #
  # backend "s3" {
  #   bucket       = "shrincs-review-tofu-state-097610387654"
  #   key          = "bootstrap/terraform.tfstate"
  #   region       = "us-east-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}

provider "aws" {
  region              = var.region
  allowed_account_ids = [var.account_id]
  default_tags {
    tags = {
      project        = "shrincs-review"
      "shrincs:role" = "bootstrap"
    }
  }
}
