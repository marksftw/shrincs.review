output "security_group_id" {
  value = aws_security_group.proxy.id
}

output "private_ip" {
  description = "Fixed at plan time: cidrhost(subnet_cidr, host_number)."
  value       = local.private_ip
}

output "proxy_url" {
  description = "Value for HTTPS_PROXY / HTTP_PROXY on the clients."
  value       = "http://${local.private_ip}:${var.listen_port}"
}

output "allowed_domains" {
  description = "CONNECT allow-list per source subnet."
  value       = { for k, s in local.sources : k => s.connect_domains }
}

output "squid_conf" {
  description = "Rendered squid.conf (for review in the plan; not secret)."
  value       = local.squid_conf
}

output "instance_id" {
  value = aws_instance.proxy.id
}
