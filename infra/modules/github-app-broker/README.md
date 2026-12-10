# modules/github-app-broker

GitHub App credentials and the Lambdas that talk to GitHub as `shrincs-review-bot` or `shrincs-review-orchestrator`.

- **KMS keys** (`aws_kms_external_key`, `RSA_2048`, `SIGN_VERIFY`) created **without key material**. The owner imports each App's private key from `/dev/shm` on the admin box ([`docs/runbooks/key-rotation.md`](../../docs/runbooks/key-rotation.md)). One alias per App; `KMS_KEY_ID` is the alias, so rotation flips `active_keys`. Only that App's broker roles get `kms:Sign`.
- **One broker per caller**: the single `broker.zip` deployed once per caller with a fixed scope in its environment, never taken from the caller's event. Each resource policy allows exactly one caller role.

  | Broker | Caller | Scope | Exists when |
  |---|---|---|---|
  | `broker-hygiene` | hygiene | contents read; checks, issues, pull_requests, discussions write | always |
  | `broker-merge` | merge-queue | `contents:write`, `pull_requests:write` | always |
  | `broker-reconciler` | reconciler | calls `/app/hook/deliveries` itself, never returns the App JWT | always |
  | `broker-dispatcher` | dispatcher | `contents:read` | `enable_runner_fleet` |
  | `broker-collector` | result-collector | `checks:write` | `enable_runner_fleet` |
  | `broker-webhost` | API host role | `contents:read` | `enable_prelaunch_brokers` |
  | `broker-deployer` | site-deployer | `contents:read` | `enable_prelaunch_brokers` |
  | `broker-orchestrator` | orchestrator (orchestrator App) | contents, pull_requests, issues, discussions write | `enable_orchestrator` |

  `broker-backup` is disabled (owner decision). Broker env: `BROKER_NAME`, `BROKER_MODE` (`installation-token` or `hook-deliveries`), `BROKER_SCOPE` (JSON permissions), `BROKER_APP` (`bot`/`orchestrator`), `KMS_KEY_ID`, `GITHUB_APP_ID`, `GITHUB_INSTALLATION_ID`, `CONTENT_REPO`, `TOKEN_CACHE_SECONDS` (3000).
- **Secret containers** (no value): the webhook secret (webhook-ingest only) and the **shared internal HMAC key** `shrincs-review/internal-hmac` (`checker/src/internal-hmac.ts`), read by the API host, webhook-ingest, hygiene and the dispatcher.
- **`webhook-ingest`**: function URL (`NONE` auth, with the `InvokeFunctionUrl` permission and an `InvokeFunction` permission limited to function-URL invocations), reserved concurrency 20, 1 MiB body cap, dedup on `audit/<delivery-id>` (kept 1 year). The URL is **not** an output.
- **`hygiene`**: `shrincs-gate`, Discussion creation through an SQS token bucket (6/min, 350/hour).
- **`merge-queue`** and **`reconciler`**: reserved concurrency 1, every 15 minutes, their own broker only.
- Common env: `CONTENT_REPO`, `PLATFORM_REPO`, `TASK_API_BASE` (`https://<canonical hostname>`), `INTERNAL_HMAC_SECRET_ARN`, and `BROKER_FUNCTION_NAME` where a broker exists.

Implements: 03 §2.3 D (Apps, "Where private keys live" steps 1–5, "Webhook flow" steps 1–6), §2.3 E, §3.2 (webhook-ingest, hygiene, merge-queue and brokers rows). Requirements: REQ-751, REQ-1306, REQ-1308, REQ-1309, REQ-577. Threats: T-08, T-09, T-14, T-15, T-31, A-05.

App IDs and installation IDs are not secret; they are root variables (`bot_app_id`, `bot_installation_id`, `orchestrator_*`) filled after the owner registers the Apps.
