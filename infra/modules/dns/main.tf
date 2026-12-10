# dns: Route 53 records in the existing zone, CAA, mail hardening, health checks.
# 03 §1.5, §2.3 F, §2.3 G (Monitoring). Threats T-27, A-09.

terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

locals {
  le_issue = var.caa_letsencrypt_accounturi == "" ? "0 issue \"letsencrypt.org; validationmethods=dns-01,tls-alpn-01,http-01\"" : "0 issue \"letsencrypt.org; validationmethods=dns-01,tls-alpn-01,http-01; accounturi=${var.caa_letsencrypt_accounturi}\""
  alias_records = merge(
    {
      staging   = { name = "staging.${var.apex_domain}", target = var.staging_distribution_domain }
      artifacts = { name = "artifacts.${var.apex_domain}", target = var.artifacts_distribution_domain }
    },
    var.cutover_enabled ? { apex = { name = var.apex_domain, target = var.prod_distribution_domain } } : {},
  )
  alias_pairs = merge([
    for k, r in local.alias_records : {
      "${k}-A"    = merge(r, { type = "A" })
      "${k}-AAAA" = merge(r, { type = "AAAA" })
    }
  ]...)
  health_fqdns = var.cutover_enabled ? toset([var.apex_domain, "staging.${var.apex_domain}"]) : toset(["staging.${var.apex_domain}"])
}

resource "aws_route53_record" "alias" {
  for_each        = local.alias_pairs
  zone_id         = var.zone_id
  name            = each.value.name
  type            = each.value.type
  allow_overwrite = true # UPSERT over the Squarespace apex A at cutover
  alias {
    name                   = each.value.target
    zone_id                = var.cloudfront_zone_id
    evaluate_target_health = false
  }
}

# www stays a CNAME (same type as today) so the change is a clean UPSERT; CloudFront redirects www -> apex.
resource "aws_route53_record" "www" {
  count           = var.cutover_enabled ? 1 : 0
  zone_id         = var.zone_id
  name            = "www.${var.apex_domain}"
  type            = "CNAME"
  ttl             = var.ttl
  records         = [var.prod_distribution_domain]
  allow_overwrite = true
}

resource "aws_route53_record" "origin" {
  zone_id = var.zone_id
  name    = var.origin_hostname
  type    = "A"
  ttl     = var.ttl
  records = [var.origin_ip]
}

resource "aws_route53_record" "caa" {
  zone_id = var.zone_id
  name    = var.apex_domain
  type    = "CAA"
  ttl     = var.ttl
  records = [
    "0 issue \"amazon.com\"",
    local.le_issue,
    "0 issuewild \";\"",
    "0 iodef \"mailto:${var.caa_iodef_email}\"",
  ]
}

# The domain sends no mail (03 §2.3 F step 3).
resource "aws_route53_record" "spf" {
  zone_id         = var.zone_id
  name            = var.apex_domain
  type            = "TXT"
  ttl             = var.ttl
  records         = ["v=spf1 -all"]
  allow_overwrite = true
}

resource "aws_route53_record" "dmarc" {
  zone_id = var.zone_id
  name    = "_dmarc.${var.apex_domain}"
  type    = "TXT"
  ttl     = var.ttl
  records = ["v=DMARC1; p=reject;"]
}

resource "aws_route53_record" "null_mx" {
  zone_id = var.zone_id
  name    = var.apex_domain
  type    = "MX"
  ttl     = var.ttl
  records = ["0 ."]
}

resource "aws_route53_health_check" "https" {
  for_each          = local.health_fqdns
  fqdn              = each.value
  port              = 443
  type              = "HTTPS"
  resource_path     = var.health_check_path
  request_interval  = 30
  failure_threshold = 3
  enable_sni        = true
  tags              = { Name = "healthz ${each.value}", "shrincs:role" = "web" }
}
