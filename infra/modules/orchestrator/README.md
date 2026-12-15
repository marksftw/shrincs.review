# modules/orchestrator

Component C, deployed only when `enable_orchestrator = true`.

- **`orchestrator` Lambda** (Node 22, arm64, 15-minute timeout, reserved concurrency 1) in the **private orchestrator subnet**. Its SG has no inbound rules; egress is the egress proxy (03 §2.3 C allow-list), the DynamoDB gateway endpoint and the resolver. `HTTPS_PROXY` (`http://<proxy private IP>:3128`) and `NO_PROXY` (`dynamodb.us-east-1.amazonaws.com`, `s3.us-east-1.amazonaws.com`, `.s3.us-east-1.amazonaws.com`: gateway endpoints) are set; the function's HTTP clients and AWS SDK must use them. Env also has the `REQUIRED_ENV` of `infra/lambdas/orchestrator/config.ts`: `ORCHESTRATOR_ENABLED` (follows `schedule_enabled`), `BUDGET_TABLE`, `CONTENT_REPO`, `PLATFORM_REPO`, `TASK_API_BASE`, `INTERNAL_HMAC_SECRET_ARN` (readable by its role), `BROKER_FUNCTION_NAME`; and `ORCHESTRATOR_PROVIDERS` (JSON list), `BEDROCK_MODEL_ID`.
- **Triggers**: EventBridge Scheduler every hour (C27, REQ-801) and the `orchestrator-events` SQS queue (fed by webhook-ingest) through an event-source mapping. Debounce (≤1 event pass per 30 min, ≤24 event passes and ≤48 passes a day) is enforced in code against the budget table.
- **Budget ledger**: DynamoDB `shrincs-review-orchestrator-budget` (on-demand, `pk`/`sk` strings, PITR).
- **Models**: `providers_enabled` (root `orchestrator_providers`, default `["bedrock"]`). Bedrock rights are `InvokeModel`, `InvokeModelWithResponseStream`, `Converse` and `ConverseStream` on the inference profile `us.anthropic.claude-opus-5-5` and the foundation-model ARNs it routes to. `openai`/`anthropic` each add an empty API-key secret container readable only by this role.
- **Executor policy**: an SSM `String` parameter (only `triage:` labels, no comments, `orchestrator/` branches, per-run caps of 03 §2.3 C / REQ-812).
- **Kill switch**: `schedule_enabled = false` disables the schedule and the event-source mapping and sets `PAUSED`. Other switches: revoke the App installation, the Task API "orchestrator paused" flag (`docs/runbooks/kill-switches.md`).

Implements: 03 §2.3 C, §3.1 (orchestrator zone), §3.2 (orchestrator row). Requirements: REQ-801, REQ-802, REQ-812, REQ-816, REQ-817, REQ-731. Threats: T-20, T-21, A-01, A-10.

Operator check: the foundation-model ARN list (regions and model ID suffix) is marked UNVERIFIED; confirm it with `aws bedrock get-inference-profile`.
