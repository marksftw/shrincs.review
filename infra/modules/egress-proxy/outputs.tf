output "security_group_id" {
  value = aws_security_group.proxy.id
}

output "private_ip" {
  value = aws_instance.proxy.private_ip
}

output "proxy_url" {
  description = "Value for HTTPS_PROXY on the orchestrator."
  value       = "http://${aws_instance.proxy.private_ip}:${var.listen_port}"
}

output "allowed_domains" {
  value = local.domains
}
