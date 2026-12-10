# modules/observability

Monitoring and threat detection, all of it alerting to one SNS topic with an owner-confirmed email subscription.

- **Threat detection.** GuardDuty is on, plus an account-level IAM Access Analyzer.
- **Lambda and SQS alarms.**
  - Errors on every function.
  - `webhook-ingest` throttles, and `webhook-ingest` signature failures through a log metric filter (a flood or a leaked URL).
  - Age of the oldest message on each queue.
  - Orchestrator passes per day above 48.
- **Runner alarms** on the reaper-published metrics `Shrincs/Runners`: running job VMs above the cap, and any job VM older than its maximum age.
- **Cost-flood alarms**: CloudWatch Logs ingested bytes per day, and artifacts CloudFront bytes downloaded per day.
- **Health checks.** An alarm on each Route 53 `/healthz` check.
- **Control-plane change alerts.** An EventBridge rule on CloudTrail management events forwards every non-`Get*` call to IAM, KMS, Route 53, Route 53 Domains, CloudTrail or GuardDuty to SNS.
- **LLM budget.** An AWS Budget on the Bedrock share of the $1,000/month combined LLM cap. The provider-side hard caps are set by the owner (03 §5.1 action 11).

Implements: 03 §2.3 G (Monitoring, Threat detection), §2.3 H (cost-exhaustion paths), §7.3 mitigation (6). Threats: T-09, T-10, T-28, T-30, A-10.

The account-level monthly budget (alerts at $200/$500/$1,000) is in `infra/bootstrap`, applied in phase 0. The hard-ceiling Budgets **action** is in `modules/runner-fleet`. 03 §4.2 also lists "budgets" here, and §5 phase 0 puts GuardDuty and Access Analyzer in `bootstrap`; this split follows the §4.2 tree for those two.

UNVERIFIED: the alarm thresholds the spec doesn't give (SQS age, bytes per day, the signature-failure count, VM age margin), the custom metric names, the log-filter pattern, and the Bedrock Cost Explorer service name.
