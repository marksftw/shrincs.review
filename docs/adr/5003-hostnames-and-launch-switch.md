# 5003 — Hostnames as variables and the launch switch

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A, §4 (cutover), §5.1; owner decisions (session 2)

## Context
The apex and `www` serve the current Squarespace site until cutover. The first deploys must not touch them.

## Decision
- `site_hostnames` (default `["staging.shrincs.review"]`; the first is canonical: `SITE_ORIGIN`,
  `TASK_API_BASE`), `artifacts_hostname` (default `artifacts.shrincs.review`) and `launch` (default `false`).
- `launch = false`: no record is created or changed at the apex or `www`; a precondition rejects them in
  `site_hostnames`. `launch = true`: apex A/AAAA alias, `www` CNAME (301 to the apex by a CloudFront Function),
  apex CAA and DMARC. (Session 3: the null MX is withdrawn; mail records are never managed, ADR 5081.)
- The hosted zone is a data source, never managed.
- Certificates come only from ACM (DNS validation, `create_before_destroy`). CAA on every managed name allows
  only `amazon.com`, `issuewild ";"`, plus an `iodef` address. No ACME client exists anywhere.

## Consequences
- Launch is a reviewed plan whose only apex changes are the records above, followed by an API host replacement
  (ADR 5001). Rollback: `launch = false`, then restore the Squarespace records from the cutover runbook.
