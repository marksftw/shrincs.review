# 0001 — Repository slug is configuration

Status: ACCEPTED (owner, 2026-12-10), with the owner decision below
Date: 2026-12-10
Spec references: 01 §0.2, REQ-1322, C31, C34; 03 §2.3 D ("Parameterize CONTENT_REPO and PLATFORM_REPO")

## Context
The spec names the repository `shrincs-review/shrincs.review`. The build session's actual GitHub home is a different
org. Links on the site, in the protocol document and in the API must point at whichever repo is live.

## Options considered
1. Hard-code `shrincs-review/shrincs.review` everywhere (spec wording).
2. Hard-code the current GitHub home.
3. Read the slug from one config file with environment overrides.

## Decision
Option 3. `config/project.json` holds `contentRepo`, `platformRepo`, `siteOrigin`, `artifactsOrigin`, `apiBase`,
defaulting to the spec's `shrincs-review/shrincs.review`. `CONTENT_REPO`, `PLATFORM_REPO` and `SITE_ORIGIN` environment
variables override it at build/run time. Hand-written prose documents (README, protocol) that must name a URL use the
spec's slug; the site and API render from config.

## Consequences
A deploy from another org sets the env vars. The protocol text names the spec slug; if the org differs at go-live the
owner re-tags the protocol (a platform PR, REQ-504).

## Owner decision 2026-12-10
`shrincsnet/shrincs.review` is the final repository; there will be no transfer. It is now the default for `contentRepo` and `platformRepo` in `config/project.json`, the API defaults and the infra variables. The slug stays configuration. Hand-written documents (README, CODEOWNERS, issue-form links, protocol document v0.2.0 and templates) name `shrincsnet/shrincs.review`. Where the spec spells the GitHub org `shrincs-review`, read `shrincsnet`; AWS resource names and the domain keep `shrincs-review` / `shrincs.review`.
