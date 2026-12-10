# orchestrator Lambda

The meta-orchestrator (01 §8; 03 §2.3 C). One invocation runs at most one pass:

1. kill switch (`ORCHESTRATOR_ENABLED`), then the trigger: `{"pass":"scheduled"}` from EventBridge Scheduler, or an
   SQS batch. SQS message bodies are never read.
2. The Task API pause flag (fails closed if the API can't be reached).
3. Pass admission in the ledger: one pass per scheduled hour, at most 1 event pass per 30 min, 24 event passes and
   48 passes per UTC day.
4. Sub-passes: lease steward (deterministic), intake triage, queue balance, task refiner, graph gardener
   (reader → planner → policy executor), and health reporter (the run report).
5. Admitted actions are executed. In dry-run mode (the default) they are only recorded.

Files: `handler.ts` (ports + pass), `main.ts` (entrypoint, `handler` + `REQUIRED_ENV`), `budget.ts` (hard budget
guard + in-memory ledger), `dynamo.ts` (DynamoDB ledger), `providers.ts` (provider interface, Bedrock Converse,
pricing, guarded gateway), `reader.ts`, `planner.ts`, `executor.ts`, `passes.ts`, `policy.ts` (= `policy/orchestrator.yaml`),
`config.ts`. Tests: `infra/lambdas/test/orchestrator-*.test.ts`. ADRs 5040–5043.

## Environment

| Variable | Required | Default | Meaning |
|---|---|---|---|
| `ORCHESTRATOR_ENABLED` | yes | — | Kill switch. Only the exact value `true` runs a pass. |
| `ORCHESTRATOR_DRY_RUN` | no | `true` | Only `false` executes actions. Otherwise they are planned and reported. |
| `ORCHESTRATOR_PROVIDERS` | no | `["bedrock"]` | JSON list, in order of use. Only `bedrock` is implemented. `openai` and `anthropic` fail with "not configured". |
| `BEDROCK_MODEL_ID` | no | `us.anthropic.claude-opus-5-5` | Inference profile ID for Converse. |
| `BUDGET_TABLE` | yes | — | DynamoDB table (string keys `pk`, `sk`) for the budget and pass ledger. |
| `ORCHESTRATOR_MONTHLY_CAP_USD` | no | `1000` | Monthly cap (REQ-803). |
| `ORCHESTRATOR_DAILY_ALLOWANCE_USD` | no | `33` | UTC-day allowance (REQ-803). |
| `ORCHESTRATOR_RUN_CEILING_USD` | no | monthly / 2,300 | Per-run ceiling (01 §17 row 12). Must not exceed the daily allowance. |
| `ORCHESTRATOR_PRICES` | no | policy | JSON `{"<provider>:<model>": {"input","output","cache_read","cache_write"}}` in USD per million tokens. Overrides the UNVERIFIED policy prices. A model with no price can't be called. |
| `CONTENT_REPO`, `PLATFORM_REPO` | yes | — | `shrincsnet/shrincs.review` (ADR 0001). |
| `TASK_API_BASE` | yes | — | HTTPS origin of the Task API (through CloudFront). |
| `INTERNAL_HMAC_SECRET_ARN` | yes | — | Signs `/internal/orchestrator/credential` and `/internal/events` (`checker/src/internal-hmac.ts`). |
| `BROKER_FUNCTION_NAME` | yes | — | `broker-orchestrator`, which issues installation tokens for the `shrincs-review-orchestrator` App. |
| `AWS_REGION` | yes | — | Set by Lambda. |

Malformed values throw at start-up. The orchestrator never falls back to a wider limit.

## Budget guard

- **Before every model call**, the worst case is reserved in one conditional DynamoDB transaction against the run,
  the UTC day and the month together. The worst case is (UTF-8 bytes of the prompt + 512) × the highest input-side
  price + `max_tokens` × the output price. If any limit would be exceeded, the provider is not called.
- **After the call**, the actual cost from the `usage` tokens is settled. Settlement can be lower or higher than the
  reservation, and it is never refused.
- A crash or a provider error keeps the worst case booked.
- A retried invocation is caught twice over. Pass admission rejects the duplicate run ID, and reusing a call ID from
  another invocation is refused with `duplicate-call`.
- Each sub-pass may commit only its `spend_share` of the run ceiling.
- Items in the ledger:
  - `budget#month#YYYY-MM`, `budget#day#YYYY-MM-DD` and `budget#run#<run>` (sk `total`, field `committed`, µUSD)
  - `budget#run#<run>`/`call#<id>` (each reservation)
  - `pass#<run>`/`run`, `passes#day#<d>`/`total|event` and `passes#event`/`last`

## IAM needs (orchestrator role)

- `bedrock:Converse` is authorized as `bedrock:InvokeModel`. Grant `bedrock:InvokeModel` (plus
  `bedrock:InvokeModelWithResponseStream` only if streaming is ever added) on these resources:
  - the inference profile `arn:aws:bedrock:us-east-1:<account>:inference-profile/us.anthropic.claude-opus-5-5`;
  - the foundation-model ARNs it routes to in each US region it uses: `arn:aws:bedrock:<region>::foundation-model/anthropic.claude-opus-5-5*`.

  The exact profile and model ARNs are UNVERIFIED. Read them with `aws bedrock get-inference-profile`.
- DynamoDB on `BUDGET_TABLE` only: `GetItem`, `PutItem`, `UpdateItem`, `ConditionCheckItem`. `TransactWriteItems` is
  authorized through these per-item actions.
- `lambda:InvokeFunction` on `broker-orchestrator` only.
- `secretsmanager:GetSecretValue` on `INTERNAL_HMAC_SECRET_ARN`. This secret is used to sign the request to
  `POST /internal/orchestrator/credential`, which returns the per-run Task API credential. That credential is then
  used for `POST /api/v1/admin/leases/:id/reassign`.
- CloudWatch Logs for its own log group. The function also needs the VPC execution policy if it runs in the
  orchestrator subnet.
- The run reaches Bedrock through the egress proxy (`bedrock-runtime.us-east-1.amazonaws.com` is on the allow-list) or
  a VPC interface endpoint. The AWS SDK does not read `HTTPS_PROXY` by itself, so the shared lib must configure a proxy
  agent.

## Running Bedrock-only

Set `ORCHESTRATOR_PROVIDERS=["bedrock"]` (or leave it unset) and `BEDROCK_MODEL_ID=us.anthropic.claude-opus-5-5`.
Grant the IAM permissions above, and enable model access for the Opus 5.5 models in the Bedrock console.

Set `ORCHESTRATOR_PRICES` from the Bedrock price list. Keep `ORCHESTRATOR_DRY_RUN` unset for the first week
(03 §5 phase 5: "1-week dry-run clean"). Then set `ORCHESTRATOR_ENABLED=true`.

AWS Budgets on Bedrock stays the backstop if the configured prices are wrong.

## Not wired yet

`main.ts` wires DynamoDB and Bedrock through dynamic imports of `@aws-sdk/client-dynamodb@3.1188.0` and
`@aws-sdk/client-bedrock-runtime@3.1188.0`, which must be added to the lambdas workspace with exact pins. The
`TaskApiPort` and `GithubPort` adapters come from `infra/lambdas/lib`. Until they exist, an enabled pass stops with
"not wired" before any model call.
