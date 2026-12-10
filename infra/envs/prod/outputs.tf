# The webhook-ingest function URL is intentionally not output (03 §2.3 D).

output "canonical_origin" {
  value = local.task_api
}

output "site_aliases" {
  value = local.site_aliases
}

output "api_host_instance_id" {
  value = module.web_host.instance_id
}

output "api_env" {
  description = "Rendered /etc/shrincs/api.env (non-secret)."
  value       = module.web_host.api_env
}

output "distribution_domain" {
  value = module.web_host.distribution_domain
}

output "artifacts_bucket" {
  description = "Upload the API host release to releases/api-host/<version>.tar.gz here before apply."
  value       = module.web_host.artifacts_bucket
}

output "egress_allow_lists" {
  value = module.egress_proxy.allowed_domains
}

output "secret_containers" {
  description = "Empty secrets to fill from the admin box with `aws secretsmanager put-secret-value`."
  value = merge(
    module.web_host.host_secret_arns,
    {
      internal-hmac         = module.github_app_broker.internal_hmac_secret_arn
      github-webhook-secret = module.github_app_broker.webhook_secret_arn
    },
    try(module.orchestrator[0].provider_key_secret_arns, {}),
  )
}

output "app_key_ids" {
  description = "KMS key IDs awaiting imported App key material."
  value       = module.github_app_broker.app_key_ids
}

output "brokers" {
  value = module.github_app_broker.brokers
}

output "dns_records" {
  value = module.dns.managed_record_names
}

output "launch_template_ids" {
  value = one(module.runner_fleet[*].launch_template_ids)
}

output "site_bucket" {
  value = module.web_host.site_bucket
}

output "distribution_id" {
  value = module.web_host.distribution_id
}

output "artifacts_distribution_id" {
  value = module.web_host.artifacts_distribution_id
}

output "backups_bucket" {
  value = module.web_host.backups_bucket
}

output "site_deployer_function_name" {
  value = module.web_host.deployer_function_name
}

output "egress_proxy_instance_id" {
  value = module.egress_proxy.instance_id
}

output "lambda_function_names" {
  description = "Base-deploy Lambda names (webhook-ingest, hygiene, merge-queue, reconciler, sweeper)."
  value       = module.github_app_broker.function_names
}
