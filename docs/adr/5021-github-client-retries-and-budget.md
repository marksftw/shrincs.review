# 5021 — GitHub client: retries, rate limits and per-invocation budget

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 §7.7 (REQ-761, REQ-762); 03 §2.3 D

## Context
REQ-762 splits the App's 5,000/h REST budget by function but does not say how a single invocation is bounded or how
rate-limit responses are handled.

## Decision
- One `GitHubClient` per invocation with a call budget (default 200; hygiene 120 via `GITHUB_CALL_BUDGET`). Every
  HTTP attempt, including retries and download redirects, counts. Exhaustion throws `BudgetExhaustedError`.
- 5xx and network errors: up to 4 retries, exponential backoff from 500 ms with jitter.
- 403/429 with `Retry-After`, or `x-ratelimit-remaining: 0` + `x-ratelimit-reset`, or a "secondary rate limit" body:
  wait as told (60 s when no header) and retry; a wait above 60 s throws `RateLimitedError` so the Lambda does not
  sleep through its timeout.
- Pagination follows `Link: rel="next"` only on the configured API origin; credentials are never sent elsewhere.
- Archive/asset downloads follow GitHub's redirect manually and WITHOUT the Authorization header.
- Hourly share accounting (the 70 % alert) is not implemented here: it needs shared state (UNVERIFIED design: a
  DynamoDB counter or CloudWatch metric) and is left to the observability package.

## Consequences
Callers handle `BudgetExhaustedError` / `RateLimitedError` by failing the invocation; async retries and the
reconciler's sweep catch up later.
