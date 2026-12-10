output "health_check_ids" {
  value = { (var.health_check_hostname) = aws_route53_health_check.https.id }
}

output "managed_record_names" {
  description = "For the daily zone drift check (03 §2.3 G)."
  value = concat(
    sort(keys(aws_route53_record.alias)),
    [for r in aws_route53_record.www : "${r.name} CNAME"],
    [for r in aws_route53_record.caa : "${r.name} CAA"],
    [for r in aws_route53_record.dmarc : "${r.name} TXT"],
    [for r in aws_route53_record.null_mx : "${r.name} MX"],
  )
}
