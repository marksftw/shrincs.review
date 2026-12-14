# 0034 — Issue filer: Lambda invoke through the egress proxy, one hard deadline

Status: ACCEPTED (session 20 kickoff, production failure 2026-12-11 05:20Z). Choices marked **[design choice]** were
made by the implementing agent and can be revised without reopening the decision.
Date: 2026-12-11
Amends: ADR 0029 (bug reports file through `broker-reporter`).

## Context
An authenticated `POST /api/v1/reports/bug` hung until CloudFront returned 504, and nothing was recorded. The API host
has no direct egress. `HTTPS_PROXY` points at the egress proxy, which allows `lambda.us-east-1.amazonaws.com`. The AWS
SDK's default `NodeHttpHandler` ignores `HTTPS_PROXY`, so the broker invoke tried a direct connection and hung. The
10 s timeout covered only the GitHub fetch, so the request never reached the manual fallback. With the mitigation
`ISSUE_FILER=0` in place, the fallback said `github-app-lacks-issues-write`, which was wrong.

## Decision
1. **A code fix, not a VPC endpoint [design choice].** `LambdaClient` gets `requestHandler: FetchHttpHandler` from
   `@smithy/fetch-http-handler`, which client-lambda already depends on, so no new package. Its `customFetch` hook
   passes Bun's `fetch` an explicit `proxy` that `proxyFor(url, env)` picks from `HTTPS_PROXY`/`https_proxy`, unless
   `NO_PROXY`/`no_proxy` matches the host. This mirrors how the API's other outbound calls, all through Bun `fetch`,
   already reach GitHub through the proxy. The API has no other AWS SDK client, so there was no pattern to reuse.
   Rejected alternatives:
   - A Lambda interface endpoint with private DNS. It needs an infra apply, costs money per AZ per hour, and leaves
     a proxy-blind client that would hang again on the next host without the endpoint.
   - `NodeHttpHandler` with `https-proxy-agent`. Bun's support for custom `http.Agent` tunnels is uncertain, and it
     adds a dependency.
   The client also sets `maxAttempts: 1`, so SDK retries cannot outlast the deadline.
2. **One deadline over the whole filing path.** `ISSUE_FILING_BUDGET_MS = 8000` covers the broker invoke, the
   duplicate search and the create or +1 comment. That is well under CloudFront's origin timeout. If the deadline
   passes or any step throws, the request returns the manual fallback with `reason: issue-filer-unavailable` and
   records the `bug_reports` row and the `report.bug.manual` audit entry. If the filer finishes after the deadline,
   it writes no second row. An issue created that late may still exist on GitHub; the next report's duplicate search
   finds it.
3. **Reasons say what happened.**
   - `issue-filer-disabled`: `ISSUE_FILER=0`.
   - `issue-filer-unconfigured`: no `BROKER_REPORTER_FUNCTION_NAME`.
   - `github-app-lacks-issues-write`: only when the broker's token really lacks `issues: write`.
   - `issue-filer-unavailable`: a timeout or an error.

## Consequences
The filer works on the API host with the proxy as it is. No infra or proxy change is needed. A slow broker or GitHub
costs a reporter at most about 8 s, never a 504.
