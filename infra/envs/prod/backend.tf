terraform {
  # Backends can't use variables; these must match infra/bootstrap.
  backend "s3" {
    bucket       = "shrincs-review-tofu-state-097610387654" # UNVERIFIED: must equal bootstrap state_bucket_name
    key          = "prod/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
