# Root module: wires the modules (03 §4.2). Applied by hand from the admin box (C4).

locals {
  staging_bucket = "${var.name_prefix}-staging-${var.account_id}"
  results_bucket = "${var.name_prefix}-results-${var.account_id}"
}

module "network" {
  source                = "../../modules/network"
  name_prefix           = var.name_prefix
  region                = var.region
  runner_bucket_names   = [local.staging_bucket, local.results_bucket]
  main_vpc_bucket_names = [local.staging_bucket]
}

module "web_host" {
  source             = "../../modules/web-host"
  name_prefix        = var.name_prefix
  region             = var.region
  vpc_id             = module.network.main_vpc_id
  subnet_id          = module.network.public_subnet_ids[0]
  vpc_resolver_cidr  = module.network.main_vpc_resolver_cidr
  ami_id             = var.web_ami_id
  zone_id            = var.zone_id
  prelaunch          = var.prelaunch
  broker_webhost_arn = lookup(module.github_app_broker.broker_function_arns, "webhost", "")
}

module "egress_proxy" {
  source                   = "../../modules/egress-proxy"
  name_prefix              = var.name_prefix
  vpc_id                   = module.network.main_vpc_id
  subnet_id                = module.network.public_subnet_ids[1]
  vpc_resolver_cidr        = module.network.main_vpc_resolver_cidr
  client_security_group_id = module.orchestrator.security_group_id
  client_cidr              = "10.42.10.0/24" # must equal network orchestrator_subnet_cidr
  ami_id                   = var.proxy_ami_id
}

module "runner_fleet" {
  source                   = "../../modules/runner-fleet"
  name_prefix              = var.name_prefix
  region                   = var.region
  runner_vpc_id            = module.network.runner_vpc_id
  runner_subnet_ids        = module.network.runner_subnet_ids
  runner_vpc_resolver_cidr = module.network.runner_vpc_resolver_cidr
  runner_s3_endpoint_id    = module.network.runner_s3_endpoint_id
  staging_bucket_name      = local.staging_bucket
  results_bucket_name      = local.results_bucket
  artifacts_bucket_arn     = module.web_host.artifacts_bucket_arn
  runner_ami_id            = var.runner_ami_id
  broker_dispatcher_arn    = module.github_app_broker.broker_function_arns["dispatcher"]
  broker_collector_arn     = module.github_app_broker.broker_function_arns["collector"]
  internal_hmac_secret_arn = module.github_app_broker.internal_hmac_secret_arn
  content_repo             = var.content_repo
  budget_hard_ceiling_usd  = var.budget_hard_ceiling_usd
  alert_email              = var.alert_email
}

module "orchestrator" {
  source                  = "../../modules/orchestrator"
  name_prefix             = var.name_prefix
  vpc_id                  = module.network.main_vpc_id
  subnet_id               = module.network.orchestrator_subnet_id
  proxy_security_group_id = module.egress_proxy.security_group_id
  proxy_url               = module.egress_proxy.proxy_url
  broker_orchestrator_arn = module.github_app_broker.broker_function_arns["orchestrator"]
  content_repo            = var.content_repo
  platform_repo           = var.platform_repo
  schedule_enabled        = var.orchestrator_enabled
}

module "github_app_broker" {
  source                        = "../../modules/github-app-broker"
  name_prefix                   = var.name_prefix
  region                        = var.region
  content_repo                  = var.content_repo
  platform_repo                 = var.platform_repo
  prelaunch                     = var.prelaunch
  jobs_queue_arn                = module.runner_fleet.jobs_queue_arn
  jobs_queue_url                = module.runner_fleet.jobs_queue_url
  orchestrator_events_queue_arn = module.orchestrator.events_queue_arn
  orchestrator_events_queue_url = module.orchestrator.events_queue_url
  external_callers = {
    dispatcher   = module.runner_fleet.dispatcher_role_arn
    collector    = module.runner_fleet.collector_role_arn
    orchestrator = module.orchestrator.role_arn
    webhost      = module.web_host.role_arn
    backup       = ""
  }
}

module "dns" {
  source                        = "../../modules/dns"
  zone_id                       = var.zone_id
  cutover_enabled               = var.cutover_enabled
  cloudfront_zone_id            = module.web_host.cloudfront_zone_id
  prod_distribution_domain      = module.web_host.distribution_domains["prod"]
  staging_distribution_domain   = module.web_host.distribution_domains["staging"]
  artifacts_distribution_domain = module.web_host.artifacts_distribution_domain
  origin_ip                     = module.web_host.public_ip
  caa_iodef_email               = var.alert_email
}

module "observability" {
  source                     = "../../modules/observability"
  name_prefix                = var.name_prefix
  alert_email                = var.alert_email
  lambda_function_names      = concat(values(module.runner_fleet.function_names), values(module.github_app_broker.function_names), values(module.orchestrator.function_names))
  webhook_function_name      = module.github_app_broker.function_names["webhook-ingest"]
  orchestrator_function_name = module.orchestrator.function_names["orchestrator"]
  sqs_queue_names            = [module.runner_fleet.jobs_queue_name, module.runner_fleet.jobs_dlq_name]
  health_check_ids           = module.dns.health_check_ids
  artifacts_distribution_id  = module.web_host.artifacts_distribution_id
}

module "github" {
  count               = var.enable_github ? 1 : 0
  source              = "../../modules/github"
  content_repo        = var.content_repo
  bot_app_id          = var.bot_app_id
  orchestrator_app_id = var.orchestrator_app_id
}
