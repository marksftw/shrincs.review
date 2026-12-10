terraform {
  # OpenTofu 1.13 (S3 native locking via `use_lockfile` needs >= 1.10).
  required_version = ">= 1.13.0, < 1.14.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 6.75.0"
    }
    github = {
      source  = "integrations/github"
      version = "= 6.13.0"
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

# Used only when enable_github = true, from the admin box, with the offline-key admin App. The key is read
# from a tmpfs path given for that one session (-var github_admin_app_pem_file=/dev/shm/...); the file
# content is read by the provider at runtime and is never a variable value.
provider "github" {
  owner = var.github_owner
  dynamic "app_auth" {
    for_each = var.enable_github ? [1] : []
    content {
      id              = var.github_admin_app_id
      installation_id = var.github_admin_installation_id
      pem_file        = file(var.github_admin_app_pem_file)
    }
  }
}
