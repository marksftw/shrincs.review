# modules/github-app-broker

GitHub App credentials and every Lambda that talks to GitHub as `shrincs-review-bot` or `shrincs-review-orchestrator`.

- **KMS keys** (`aws_kms_external_key`, `RSA_2048`, `SIGN_VERIFY`). They are created **without key material**. The owner imports each App's private key from `/dev/shm` on the admin box; see [`docs/runbooks/key-rotation.md`](../../docs/runbooks/key-rotation.md). There is one alias per App. To rotate, add a new `app_keys` entry, import into it, flip `active_keys`, then delete the old key on GitHub. Only that App's broker roles get `kms:Sign`.
- **One broker per caller, each with a fixed scope** in its configuration, never taken from the caller's event. Each one caches installation tokens for 50 minutes. The resource policy allows exactly one caller role.

  | Broker | Caller | Scope |
  |---|---|---|
  | `broker-dispatcher` | dispatcher | `contents:read` |
  | `broker-collector` | result-collector | `checks:write` |
  | `broker-hygiene` | hygiene | contents read; checks, issues, pull_requests, discussions write |
  | `broker-merge` | merge-queue | `contents:write`, `pull_requests:write` |
  | `broker-backup` | backup task | read on contents, issues, discussions |
  | `broker-webhost` | web host, only while `prelaunch = true` | `contents:read` |
  | `broker-orchestrator` | orchestrator | the orchestrator App only |
  | `broker-reconciler` | reconciler | calls `/app/hook/deliveries` itself and never returns the App JWT |

- **Secret containers**, with no value: the webhook secret (readable by `webhook-ingest` only) and the `/internal/events` HMAC key. Values are set from the admin box (`aws secretsmanager put-secret-value`) and never pass through state.
- **`webhook-ingest`**: a function URL with `authorization_type = NONE`, reserved concurrency 20 and a 1 MiB body cap. HMAC is checked before any write, bot-sender label loops are dropped, and deliveries are deduplicated with an `If-None-Match` put on `audit/<delivery-id>` (kept 1 year). The URL is **not** an output.
- **`hygiene`**: posts the `shrincs-gate` check run and handles Discussion creation through an SQS token bucket (6/min, 350/hour).
- **`merge-queue`**: reserved concurrency 1, every 15 minutes, `broker-merge` only.
- **`reconciler`**: every 15 minutes, `broker-reconciler` only.

Implements: 03 §2.3 D (Apps, "Where private keys live" steps 1–5, "Webhook flow" steps 1–6), §2.3 E, §3.2 (webhook-ingest, hygiene, merge-queue and brokers rows). Requirements: REQ-751, REQ-1306, REQ-1308, REQ-1309, REQ-577. Threats: T-08, T-09, T-14, T-15, T-31, A-05.

UNVERIFIED and open points:
- Whether the pinned provider's `aws_kms_external_key` supports asymmetric `key_spec`. The fallback (03 §2.3 D step 4) is a Secrets Manager container with a broker-only resource policy.
- 03 §3.2 says the dispatcher stores no secret, but §2.3 A says the dispatcher calls HMAC-authenticated internal quota endpoints. The dispatcher is given read access to the HMAC container.
- The App IDs and installation IDs are not secret, but they exist only after the owner registers the Apps. They are expected as SSM parameters set by the owner, and are not wired here.
