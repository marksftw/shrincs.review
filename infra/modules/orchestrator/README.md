# modules/orchestrator

Component C: the meta-orchestrator.

- **`orchestrator` Lambda** (Node 22, 15-minute timeout, reserved concurrency 1). It runs **inside the private orchestrator subnet**. Its SG has no inbound rules, and its only egress is to the egress proxy on 3128 (`HTTPS_PROXY`). It reaches GitHub, the LLM providers and AWS APIs only through the proxy's allow-list.
- **Schedule.** EventBridge Scheduler runs a pass every hour (C27, REQ-801).
- **Event passes.** `webhook-ingest` puts submission events on the `orchestrator-events` SQS queue. The `orchestrator-trigger` Lambda debounces them: at most one pass per 30 minutes, ≤24 event passes a day and ≤48 passes in total. The debounce state is kept in a DynamoDB table.
- **Executor policy** is an SSM `String` parameter, not a secret. Only `triage:` labels are allowed; `kind:`, `state:`, `sev:`, `hygiene:` and `gate:` are denied. Comments are not allowed, and branches must be under `orchestrator/`. The per-run caps are ≤50 label ops, ≤20 reassignments and ≤2 batched PRs, with a pause at ≥10 open orchestrator PRs. Passes have a $2.00 soft ceiling within a $33/day allowance. The REQ-816 approval-rate floor is 50% over ≥20 decided PRs in 14 days.
- **Secret containers** (empty) for the dedicated OpenAI and Anthropic project keys, readable by the orchestrator role only. Bedrock access is `bedrock:InvokeModel` on `var.bedrock_model_arns` only.
- **Kill switch.** `schedule_enabled = false` disables the schedule and the event-source mapping and sets `PAUSED`. The other two switches are revoking the App installation and the Task API "orchestrator paused" flag; see `docs/runbooks/kill-switches.md`.
- **Optional `t4g.small` batch-VM launch template** (`standard` credits, IMDSv2 with hop 1, same permissions), for sweeps that need more than 15 minutes.

Implements: 03 §2.3 C, §3.1 (orchestrator zone), §3.2 (orchestrator row). Requirements: REQ-801, REQ-802, REQ-812, REQ-816, REQ-817, REQ-731. Threats: T-20, T-21, A-01, A-10.

UNVERIFIED and open points:
- 03 §2.3 C makes the orchestrator a Lambda, while §2.2 and §3.1–§3.2 still describe an "Orchestrator VM" that the schedule starts. This module follows §2.3 C (the later, settled text) and keeps the VM as an option.
- Bedrock model ARNs, Lambda memory and the batch-VM disk size aren't in the spec.
- 03 §9 #16 flags the Secrets Manager placement of the LLM keys against C16 ("lives only on the orchestrator runner") for the owner to confirm.
- The per-run Task API credential is issued per run by the API (01 §6.1), so no container is created for it.
