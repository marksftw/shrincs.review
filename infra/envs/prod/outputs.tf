# The webhook-ingest function URL is intentionally not output (03 §2.3 D).

output "web_host_instance_id" {
  value = module.web_host.instance_id
}

output "distribution_domains" {
  value = module.web_host.distribution_domains
}

output "app_key_ids" {
  description = "KMS key IDs awaiting imported App key material."
  value       = module.github_app_broker.app_key_ids
}

output "launch_template_ids" {
  value = module.runner_fleet.launch_template_ids
}
