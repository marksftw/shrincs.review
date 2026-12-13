# Runbook: kill switches

| What | Fast switch | IaC switch | Source |
|---|---|---|---|
| Orchestrator | Set the Task API's "orchestrator paused" flag, or run `aws scheduler update-schedule ... --state DISABLED` | `orchestrator_enabled = false` (disables the schedule and event-source mapping, sets `PAUSED`) | 03 §2.3 C, REQ-816 |
| Orchestrator on GitHub | Suspend or uninstall the `shrincs-review-orchestrator` installation | — | 03 §2.3 C |
| Job VMs | `aws lambda put-function-concurrency --function-name shrincs-review-dispatcher --reserved-concurrent-executions 0`, then terminate instances tagged `shrincs:role=job` | Set `max_running_vms = 0` | 03 §2.3 B |
| Spend ceiling | The Budgets action attaches a deny-`ec2:RunInstances` policy to the dispatcher automatically | `budget_hard_ceiling_usd` | 03 §2.3 H |
| Webhook flood | Set the `webhook-ingest` reserved concurrency to 0, and rotate the webhook secret if the URL leaked | `webhook_reserved_concurrency` | 03 §2.3 D, T-09 |
| Merge automation | Set the `merge-queue` concurrency to 0 | — | T-31 |
| All GitHub App power | Revoke the App keys on GitHub, which invalidates every broker | — | 03 §2.3 D, §7.3 |
| Site | Point CloudFront at a static maintenance page, or revert `site-current` | — | 03 §2.3 A |

After any switch is used, open an infra PR or an incident note recording what was switched and why (C5).
