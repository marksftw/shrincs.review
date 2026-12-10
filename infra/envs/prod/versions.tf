terraform {
  required_version = ">= 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 6.20.0" # UNVERIFIED: chosen without registry access; lock with hashes
    }
    github = {
      source  = "integrations/github"
      version = "= 6.7.0" # UNVERIFIED: chosen without registry access; lock with hashes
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

# Used only when enable_github = true, from the admin box, with the offline-key admin App.
# Credentials come from GITHUB_APP_ID / GITHUB_APP_INSTALLATION_ID / GITHUB_APP_PEM_FILE in that session.
provider "github" {
  owner = split("/", var.content_repo)[0]
  app_auth {}
}
