# 5072 — Unknown site paths: the site's 404 page through a Lambda@Edge origin-response

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A (routing, intake pages); ADR 5001

## Context
Staging: `GET /nope-404` returned S3's `403` AccessDenied XML. `/findings/FND-999999` was right (404 + noindex)
because its origin group fails over to the API host on 403/404. Root cause, three parts:
- the site distribution has no 404 handling at all (no `custom_error_response`, no function on the response);
- the viewer-request function maps `/nope-404` to `/nope-404/index.html` (directory URIs);
- the S3 origin is read through OAC with only `s3:GetObject`; without `s3:ListBucket`, S3 answers a missing key
  with 403 AccessDenied, not 404.

## Options considered
1. `custom_error_response` 403/404 → `/404.html`, response 404. Rejected: it is distribution-wide; it would replace
   the Task API's 403 (`limit-reached`) and 404 (`no-work`, `not-found`) JSON bodies on `/api/*` (ADR 4001) and the
   API intake page's 404 on `/findings/FND-*`.
2. Grant OAC `s3:ListBucket`: status becomes 404 but the body stays S3 XML. Not enough alone.
3. Origin group with a "404 origin": the secondary origin receives the same URI, and S3 returns 200 for an existing
   object; no way to map every path to one object with status 404 without code.
4. CloudFront Function on viewer-response: can change the status but not the body.
5. Lambda@Edge origin-response on the default behaviour only: on GET/HEAD 403/404 from the S3 site origin, return
   the site's `/404.html` (read from `site/404.html` with the function role, cached 5 min per environment) with
   status 404, `text/html`, `X-Robots-Tag: noindex`, `Cache-Control: public, max-age=60`.

## Decision
Option 5 (`infra/lambdas/edge-not-found`, `aws_lambda_function.edge_not_found`). Not attached to `/api/*`,
`/auth/*`, `/internal/*`, `/healthz`, `/findings/FND-*` or `/data/*`, and not to the artifacts distribution. Lambda@Edge
has no environment variables, so bucket/prefix/region come from the request's S3 origin (`<bucket>.s3.<region>
.amazonaws.com`, path `/site`). If the page cannot be read, a built-in noindex page is served, still with 404.
Role: `s3:GetObject` on `site/404.html` only, plus its own `/aws/lambda/us-east-1.<name>` log groups in any region.
Runs on x86_64 (Lambda@Edge has no arm64), Node 22, published version, us-east-1 (precondition).

## Consequences
- Plan adds `aws_iam_role.edge_not_found`, `aws_iam_role_policy.edge_not_found`, `aws_lambda_function.edge_not_found`
  and changes `aws_cloudfront_distribution.site` in place (one association). The zip `edge-not-found.zip` must be in
  `dist/lambda` (`bun run package -- --lambdas-only`).
- Destroying the function needs CloudFront to drop its replicas first (remove the association, apply, wait).
- A genuine S3 403 on the default behaviour (for example a broken OAC) now also looks like 404; the S3 403 for
  `/` or key pages would still fail the smoke `GET /` checks.
- Logs for the function are spread over the edge regions (`/aws/lambda/us-east-1.<name>` in each).
