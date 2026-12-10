variable "content_repo" {
  description = "owner/name of the repo the rulesets and labels apply to (03 §2.3 D: CONTENT_REPO)."
  type        = string
}

variable "maintainers_team_slug" {
  description = "Team created by the owner (03 §5.1 action 4)."
  type        = string
  default     = "maintainers"
}

variable "bot_app_id" {
  description = "Numeric App ID of shrincs-review-bot (source pin for the required check shrincs-gate). Not secret; known after registration."
  type        = number
}

variable "orchestrator_app_id" {
  description = "Numeric App ID of shrincs-review-orchestrator (ruleset B1 bypass actor)."
  type        = number
}

variable "github_actions_app_id" {
  description = "App ID of GitHub Actions, used as the source pin for ci-merge-group and as the T1 publish bypass."
  type        = number
  default     = 15368 # UNVERIFIED: GitHub Actions integration ID is general knowledge, not from the spec
}

variable "required_check" {
  description = "The single universal required check (03 §2.3 D Ruleset M)."
  type        = string
  default     = "shrincs-gate"
}

variable "merge_queue" {
  description = "Merge queue (01 REQ-751: up to 50 PRs or every 15 minutes, squash only)."
  type = object({
    max_entries_to_build              = number
    max_entries_to_merge              = number
    min_entries_to_merge_wait_minutes = number
    check_response_timeout_minutes    = number
  })
  default = {
    max_entries_to_build              = 50
    max_entries_to_merge              = 50
    min_entries_to_merge_wait_minutes = 15
    check_response_timeout_minutes    = 60 # UNVERIFIED
  }
}

variable "severity_levels" {
  description = "C25 severity levels, used for sev:claimed-<level> and sev:verified-<level>."
  type        = list(string)
  default     = ["informational", "low", "medium", "high", "critical"]
}

variable "spec_areas" {
  description = "Spec areas for triage:area-<spec-area> labels. Empty until the area list is fixed."
  type        = list(string)
  default     = []
}
