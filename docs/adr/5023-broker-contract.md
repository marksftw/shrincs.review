# 5023 — Token broker contract

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 D "Where private keys live" step 3; 01 REQ-762

## Context
03 fixes one broker per caller with a fixed scope and 50-minute caching, and a reconciler broker that never returns
the App JWT. The event shape and validation are not specified.

## Decision
- Config from env only: `BROKER_APP`, `BROKER_SCOPE` (JSON, levels `read`/`write`; `administration`, `workflows`,
  `secrets`, `environments` are refused), `KMS_KEY_ID`, `GITHUB_APP_ID`, `GITHUB_INSTALLATION_ID`, `CONTENT_REPO`,
  optional `BROKER_MODE=reconciler`.
- Event: `{action: "token"}` (default) → `{token, expires_at, permissions}`. Every other event field is ignored; the
  token request always uses `repositories: [<CONTENT_REPO name>]` and exactly `BROKER_SCOPE`. If GitHub grants
  anything beyond the scope (other than `metadata: read`) the token is refused.
- Reconciler mode: `{action: "list-deliveries", since?, max_pages? (≤5)}` → `{deliveries: [...], truncated}`;
  `{action: "redeliver", ids: number[] (≤25)}` → `{results: [{id, ok, status?}]}`. Any token request fails.
- JWT: RS256 via KMS `Sign` (RAW, RSASSA_PKCS1_V1_5_SHA_256); `iat = now − 60`, `exp = now + 540`, `iss = App ID`.
- Cache: in memory, reused for 50 min and never with less than 5 min left. Callers (`BrokerTokenSource`) additionally
  reuse a token until 5 min before `expires_at`.

## Consequences
The HCL env names for the broker must be renamed to match (see the work-package report).
