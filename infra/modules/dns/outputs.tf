output "health_check_ids" {
  value = { for k, h in aws_route53_health_check.https : k => h.id }
}

output "managed_record_names" {
  description = "For the daily zone drift check (03 §2.3 G)."
  value = concat(
    [for r in aws_route53_record.alias : "${r.name} ${r.type}"],
    [for r in aws_route53_record.www : "${r.name} CNAME"],
    ["${aws_route53_record.origin.name} A", "${aws_route53_record.caa.name} CAA", "${aws_route53_record.dmarc.name} TXT", "${aws_route53_record.null_mx.name} MX"],
  )
}
