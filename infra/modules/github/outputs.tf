output "ruleset_ids" {
  value = {
    M               = github_repository_ruleset.main.ruleset_id
    B1              = github_repository_ruleset.orchestrator_branches.ruleset_id
    B2              = github_repository_ruleset.other_branches.ruleset_id
    T1              = github_repository_ruleset.tags.ruleset_id
    T1_site_current = github_repository_ruleset.site_current_tag.ruleset_id
  }
}

output "label_names" {
  value = sort(keys(local.labels))
}
