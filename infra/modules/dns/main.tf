# dns: records in the EXISTING shrincs.review zone (never managed here), CAA, mail hardening, health check.
# 03 §1.5, §2.3 F, §2.3 G (Monitoring). Threats T-27, A-09. ADR 5003.
#
# Owner decision: with launch = false NOTHING at the apex or `www` is created or changed (the apex serves
# another site until cutover). CAA goes on the managed names instead. launch = true adds the apex alias,
# the `www` CNAME (CloudFront redirects www -> apex), and apex CAA, DMARC and null MX.

terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

locals {
  www = "www.${var.apex_domain}"

  # Non-apex, non-www names served by the site distribution, plus the artifacts name.
  site_names = [for h in var.site_hostnames : h if h != var.apex_domain && h != local.www]
  alias_targets = merge(
    { for h in local.site_names : h => var.site_distribution_domain },
    { (var.artifacts_hostname) = var.artifacts_distribution_domain },
    var.launch ? { (var.apex_domain) = var.site_distribution_domain } : {},
  )
  alias_records = merge([
    for name, target in local.alias_targets : {
      "${name} A"    = { name = name, type = "A", target = target }
      "${name} AAAA" = { name = name, type = "AAAA", target = target }
    }
  ]...)

  # Certificates come only from ACM (owner decision): CAA allows exactly amazon.com.
  caa_values = concat(
    ["0 issue \"amazon.com\"", "0 issuewild \";\""],
    var.caa_iodef_email == "" ? [] : ["0 iodef \"mailto:${var.caa_iodef_email}\""],
  )
  caa_names = concat(local.site_names, [var.artifacts_hostname], var.launch ? [var.apex_domain] : [])
}

resource "aws_route53_record" "alias" {
  for_each        = local.alias_records
  zone_id         = var.zone_id
  name            = each.value.name
  type            = each.value.type
  allow_overwrite = each.value.name == var.apex_domain # launch: UPSERT over the existing apex A
  alias {
    name                   = each.value.target
    zone_id                = var.cloudfront_zone_id
    evaluate_target_health = false
  }
}

# www stays a CNAME (the type it has today) so launch is a clean UPSERT; CloudFront redirects www -> apex.
resource "aws_route53_record" "www" {
  count           = var.launch ? 1 : 0
  zone_id         = var.zone_id
  name            = local.www
  type            = "CNAME"
  ttl             = var.ttl
  records         = [var.site_distribution_domain]
  allow_overwrite = true
}

resource "aws_route53_record" "caa" {
  for_each = toset(local.caa_names)
  zone_id  = var.zone_id
  name     = each.value
  type     = "CAA"
  ttl      = var.ttl
  records  = local.caa_values
  # At launch the apex CAA replaces whatever the registrar-era zone had (the intent is to replace it).
  allow_overwrite = each.value == var.apex_domain
}

# The domain sends no mail (03 §2.3 F step 3). The existing apex `v=spf1 -all` TXT is left as it is.
resource "aws_route53_record" "dmarc" {
  count   = var.launch ? 1 : 0
  zone_id = var.zone_id
  name    = "_dmarc.${var.apex_domain}"
  type    = "TXT"
  ttl     = var.ttl
  records = ["v=DMARC1; p=reject;"]
}

resource "aws_route53_record" "null_mx" {
  count   = var.launch ? 1 : 0
  zone_id = var.zone_id
  name    = var.apex_domain
  type    = "MX"
  ttl     = var.ttl
  records = ["0 ."]
  # Launch replaces any existing apex MX with the null MX.
  allow_overwrite = true
}

resource "aws_route53_health_check" "https" {
  fqdn              = var.health_check_hostname
  port              = 443
  type              = "HTTPS"
  resource_path     = var.health_check_path
  request_interval  = 30
  failure_threshold = 3
  enable_sni        = true
  tags              = { Name = "healthz ${var.health_check_hostname}", "shrincs:role" = "web" }
}
