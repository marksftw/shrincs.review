terraform {
  # OpenTofu 1.13 (S3 native locking via `use_lockfile` needs >= 1.10).
  required_version = ">= 1.13.0, < 1.14.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 6.75.0"
    }
  }

  # Bootstrap starts with local state (the bucket doesn't exist yet). After the first apply, copy
  # `backend_override.tf.example` to `backend_override.tf` (gitignored, operator-local; OpenTofu merges
  # `*_override.tf` files over this block) and run `tofu init -migrate-state -lockfile=readonly`, so the
  # bootstrap state also lives in the versioned bucket without editing a tracked file.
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
