# 5080 — Budgets: alerts only, a runner-only hard ceiling, and the LLM cap as a root variable

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 C (LLM cap, Q-K6), §2.3 H (cost caps, Budgets action), §5.1 actions 2 and 12; owner decisions (session 3)

## Context
The owner set the account budget to $3,000/month with email alerts at $500, $1,000, $2,000 and $3,000, alerts only,
and the runner hard ceiling to $3,000. The rule: **the website must never go down for budget reasons; only CI/runner
work may stall.** The spec's figures ($200/$500/$1,000 alerts and an owner-set ceiling) are superseded. The Bedrock
budget amount was hard-coded as a module default ($1,000) and not visible at the root.

## Options considered
1. A Budgets action on the account budget (for example an SCP or a broad deny) as a backstop. It would hit the
   site, API host and webhook path too, so it is rejected.
2. Alerts only on the account budget, plus the existing runner-fleet action that denies `ec2:RunInstances` to the
   dispatcher role (chosen).

## Decision
- `infra/bootstrap`: `monthly_budget_usd = 3000`, `budget_alert_thresholds_usd = [500, 1000, 2000, 3000]` (ACTUAL,
  absolute), `alert_email` defaults to `ops+alerts@shrincs.review`. No `aws_budgets_budget_action` on it.
- `budget_hard_ceiling_usd` defaults to 3000 in `envs/prod`. Its budget covers actual account spend. At 100% the
  only Budgets action in the repo, `module.runner_fleet[0].aws_budgets_budget_action.deny_dispatcher`, attaches
  `shrincs-review-budget-deny-run-instances` (Deny `ec2:RunInstances`) to the dispatcher role only. The action's role
  may attach or detach only that policy, and only on the dispatcher role.
- `llm_monthly_cap_usd` (default 1000, Q-K6) is a root variable. It feeds both the Bedrock AWS Budget
  (`modules/observability`, alerts only) and the orchestrator's in-code monthly guard
  (`ORCHESTRATOR_MONTHLY_CAP_USD`, ADR 5040), so the two cannot disagree. The orchestrator module refuses a cap below
  the $33 daily allowance.
- **Audit (session 3).** Things that react to budget or are kill switches:
  - Bootstrap account budget: alerts only.
  - Bedrock budget: alerts only.
  - The runner-fleet Budgets action: dispatcher only.
  - The orchestrator budget ledger (ADR 5040): it gates only the orchestrator's own model calls.
  - Orchestrator `schedule_enabled` and `PAUSED`: orchestrator only.
  - The kill-switch runbook: each switch names its own component. The "Site" row is a manual incident action, not a
    budget reaction.
  - No SCP exists in the repo.
  - No `Deny` statement in the repo is tied to budget, except the dispatcher policy.
  - None of these can reach CloudFront, the S3 site bucket, the API host, Route 53 or webhook-ingest.
  - `infra/tests/policy/mail-budget.test.ts` keeps it that way.

## Consequences
- At $3,000 actual spend in a month, new job VMs stop launching. Running jobs, the site, the API and webhooks keep
  working, and spend can still exceed $3,000 through them. That is the owner's choice.
- The action does not undo itself. After raising the ceiling, or in the next month, reverse it with
  `aws budgets execute-budget-action ... --execution-type REVERSE_BUDGET_ACTION`, or detach the policy from the
  dispatcher role.
- Budget and alert mail goes to `ops+alerts@shrincs.review`, so alerting now depends on SES inbound and the
  forwarder (ADR 5082). Until the forwarder is verified, the raw SNS email subscription stays as a fallback.
- Plan-visible on re-apply:
  - Bootstrap: `aws_budgets_budget.monthly` changes in place (limit and notifications).
  - Prod:
    - `module.runner_fleet[0].aws_budgets_budget.hard_ceiling` changes in place, if the fleet is enabled.
    - `module.observability.aws_sns_topic_subscription.email` is replaced, if `alert_email` changes. A new
      confirmation mail follows.
    - `module.orchestrator[0].aws_lambda_function.orchestrator` changes in place (one environment variable).
