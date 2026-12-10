# BUILD-LOG — durable memory for the session

Read this first after a restart, then PLAN.md, `git status`, `git worktree list`, `git tag -l 'ckpt-*'`.

## Rules recap (from kickoff)
- Integrate on `build/2026-12-10`; advance only when `scripts/checkpoint-verify.sh <commit>` passes in a fresh clone; tag `ckpt-N`.
- Commits: `git commit -s` + trailers `Agent: claude-code/claude-opus-5-5` and `Task: none`. Never rewrite the branch or tags. No `.github/workflows/` on the build branch (drafts on local branch `local/workflow-drafts`).
- Ambiguities → ADR in `docs/adr/NNNN-*.md`, `Status: PROPOSED`.
- Link-and-pin only for SHRINCS upstream material; mark unverifiable values `unverified`.

## Status

| Time (UTC) | Event |
|---|---|
| 08:55 | Session start. Spec read in full (01, 02, 03). |
| 09:03 | WP0 skeleton done: workspace, policy/*.yaml, checker contracts (model, loader, snapshot, derive signatures, envelope, render), check scripts. Suite green. ADRs 0001–0005. |
| 09:06 | **ckpt-1** = c5b6169 (skeleton, verified in fresh clone). |
| 09:10 | Launched 4 worktree agents: WP1 checker (ADRs 1001+), WP2 site (2001+), WP3 content/protocol (3001+), WP4 task API (4001+). Time boxes ~110–130 min. |

| 10:33 | WP3 content merged (115 tasks / 233 slots, 29 pins, 96 nodes, protocol v0.1.0 sha256 4a3228…8676; ADRs 3001–3005). |
| 10:34 | WP2 site merged (349 pages from real content, 112 e2e pass; ADRs 2001–2003). webhook-ingest lambda + ADR 0007 in. |
| 10:36 | **ckpt-2** = 59116e7 (fresh-clone verified). Waiting on WP1 checker, WP4 api. |
| 10:40 | WP1 checker merged (125 tests; full outcome rule, links, lints, PR checks, points; ADRs 1001–1005). ADR 0008 supermajority rounding. Exact derived-state e2e added. **ckpt-3** = c326117. |
| 10:39 | axe WCAG 2.2 AA e2e scan (16 pages, 0 serious/critical). hygiene `shrincs-gate` decision core in infra/lambdas/hygiene (tests). Waiting on WP4 api (time box ~11:20). |
| 11:30 | WP4 api merged (ADRs 4001–4006). API lint delegated to checker `lintContent`; template paths fixed (`protocol/templates/<kind>.md`); `api/src/settle.ts` posts ledger points from derived outcomes after each import (idempotent; reversals via `reconcileLedger`); real-repo + settle tests. |
| 11:33 | WP5: `.github/` issue forms (appeal, conflict, bug; blank issues off), questions discussion form, PR template (fenced `key: value` record + agent declaration), CODEOWNERS = REQ-701 list; `scripts/test/github-hygiene.test.ts`. `kind:appeal`/`kind:conflict` added to policy/labels.yaml. a11y spec excluded from the no-JS project (axe needs scripts). **ckpt-4** = b6ed2cd. |
| 11:37 | **ckpt-5** = 3a17c63. Fixed settle reversals (now linked to the reversed row; a test fails on the old code). |
| 12:38 | WP6 infra OpenTofu skeleton merged (9 modules, bootstrap, envs/prod, runbooks, THREAT-MODEL, 48 static policy tests; HCL UNVERIFIED, tofu not installed). ADR 0009 records the places where 03 contradicts itself. |
| 11:36 | WP6: `infra/lambdas/hygiene/handler.ts` (ports for GitHub/Task API; check run, labels, close, intake; `parsePrForm`) + tests. Workflow drafts committed ONLY on local branch `local/workflow-drafts` (worktree /tmp/wf-drafts; action SHAs are UNVERIFIED placeholders). `scripts/` now typechecked. OpenTofu skeleton agent launched in a worktree (infra/** except lambdas). |

## In progress
- Nothing. All worktree agents finished and merged.

## Next
- See the hand-off section at the end.

## Decisions (see docs/adr)
- 0001 repo slug is configuration (`config/project.json` + env).
- 0002 `node:sqlite` for API (Bun + Node/vitest).
- 0003 static site from repo + API snapshot.
- 0004 dependency majors per spec (TS 6, Astro 5, Tailwind 4).
- 0005 policy as YAML.
- 0006 owner identity (unverified); 0007 internal HMAC format; 0008 supermajority rounding to 2 decimals.

## Problems hit
- 09:12 Committed agent worktree dirs (`.claude/worktrees/*`) as gitlinks on the build branch and advanced it without a fresh-clone check. Fixed forward (f1ac164 removes them, `.claude/` ignored); f1ac164 then verified green in a fresh clone. No rewrite. **Process from now on:** work on local branch `integration`; advance `build/2026-12-10` only by `git merge --ff-only integration` after `scripts/checkpoint-verify.sh` passes.
- `astro` not on PATH inside nested `cd site &&` script → use `bun run --cwd site <script>`.

## Hand-off (session 1, 2026-12-10)

### What is built
All three priorities are done to the point they can be tested here. The last checkpoint is **`ckpt-6`**, the tag on the commit that adds this section.
- **Public website (priority 1):** `site/` (Astro 5 + Tailwind 4), static, built from repo content plus an API snapshot (ADR 0003).
  - Every MVP page in 01 §12 (349 pages from the real content).
  - Playwright e2e with JavaScript on and off.
  - Exact derived-state assertions and an axe WCAG 2.2 AA scan (16 pages).
- **Checker (shared rules):** `checker/` covers record schemas, typed links and acyclicity, pins, content, notification and quote lints, the §5.11 outcome rule, node status, points and ledger reconciliation, PR hygiene checks, and the `validate` CLI.
- **Content (WP3):**
  - The protocol document v0.1.0 (sha256 `4a3228…8676`) and 17 task templates.
  - 29 R0 pins (values that need upstream checking are marked `unverified`) and THIRD_PARTY.md (link-and-pin only).
  - Governance files, the root docs, 96 graph nodes and the 115-task / 233-slot seed pack.
- **Task API (priority 2):** `api/` (Hono 5 on Bun, `node:sqlite`).
  - Device-flow auth, tiers, leasing and the dispatcher.
  - Reserved IDs, the ledger with settlement from derived outcomes, and admin controls.
  - HMAC `/internal/*`, idempotency, rate limits, the hash-chained audit log, and snapshot/export.
  - Task import and review-slot synthesis.
- **Priority 3:**
  - `.github/`: CODEOWNERS (REQ-701), issue and discussion forms, PR template. Tested by `scripts/test/github-hygiene.test.ts`.
  - `infra/lambdas`: `webhook-ingest` and the `hygiene` handler with the `shrincs-gate` decision core.
  - `infra/` OpenTofu skeleton. The HCL has **not** been through `tofu validate`.
  - Workflow drafts **only** on local branch `local/workflow-drafts` (worktree `/tmp/wf-drafts`). Action pins are placeholder SHAs that must be replaced with reviewed ones.

### How to run
- `bun install --frozen-lockfile`, then `bun run check` runs everything in this order: lint, typecheck, validate, unit tests, build, e2e.
- `scripts/checkpoint-verify.sh <commit>` runs the same suite in a fresh clone.
- Site: `bun run build`. It reads `CONTENT_ROOT`, `API_SNAPSHOT`, `CONTENT_REPO`, `PLATFORM_REPO` and `SITE_ORIGIN`, and writes `site/dist`. The e2e build uses `scripts/e2e-build.sh`.
- API: `bun api/src/server.ts`. It needs `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `INTERNAL_HMAC_KEY`, `ADDRESS_HASH_KEY` and `BOT_REQUEST_KEY`. The tests drive it in-process through `app.request()`.
- Content check: `bun run validate`.

### What is next
1. Owner actions (out of scope for this session): create the org and Apps, fill in the CODEOWNERS team slug `@shrincs-review/maintainers`, set up DNS and AWS, sign the protocol document, and replace the workflow action SHAs before moving the drafts onto a real branch.
2. Run `tofu init/validate/plan` on the admin box. Check the provider versions and every `# UNVERIFIED` value. Settle the rows of ADR 0009.
3. Write the adapters that connect the lambdas to the outside world: GitHub REST for `GithubPort` and HMAC fetch for `TaskApiPort` in `infra/lambdas/hygiene/handler.ts`; S3 and SQS for webhook-ingest. Also the merge-queue, reconciler and dispatcher lambdas.
4. Check the `unverified` pin values in `baseline/R0` against the upstream sources.
5. LATER-phase items in the spec: `/learn` and the content-repo split (REQ-774).

### PROPOSED ADRs (all need owner review)
- **Lead:**
  - 0001 repo slug is configuration
  - 0002 `node:sqlite`
  - 0003 static site + snapshot
  - 0004 dependency majors
  - 0005 policy YAML
  - 0006 owner identity (unverified)
  - 0007 internal HMAC format
  - 0008 supermajority rounding
  - 0009 conflicts inside the infra spec
- **Checker:**
  - 1001 schemas where the spec is silent
  - 1002 outcome-rule readings
  - 1003 link-type groups
  - 1004 quotes and points arithmetic
  - 1005 PR hygiene details
- **Site:**
  - 2001 filters and paging without JavaScript
  - 2002 data joins and gaps
  - 2003 export format
- **Content:**
  - 3001 seed points and priority
  - 3002 IMP→PIN link
  - 3003 spec root nodes
  - 3004 prior-art CON nodes
  - 3005 pin conventions
- **API:**
  - 4001 error and HTTP mapping
  - 4002 HMAC signing string (same format as 0007)
  - 4003 idempotency and replay
  - 4004 tier inputs
  - 4005 dispatch details
  - 4006 audit replay payload

## Session 2 (2026-12-10, kickoff /work/kickoff/KICKOFF.md)

Goal: ready for first test deployment (staging only) and launch. Next checkpoint tag is `ckpt-7`.

| Time (UTC) | Event |
|---|---|
| 13:46 | Session 2 start. Read hand-off, 03 in full. Removed 5 merged session-1 worktrees. `local/workflow-drafts` kept (its worktree dir was gone). Suite green in 34 s. |
| 13:50 | Owner decisions 2–4 in code: `checker/src/internal-hmac.ts` is the one HMAC implementation (API middleware + webhook-ingest re-export; cross-check test `infra/lambdas/test/internal-hmac-crosscheck.test.ts`); job quota 5/day; 4/6 refutation test. |
| 13:58 | Launched 6 worktree agents (briefs in /tmp/briefs, ADR ranges): INFRA-HCL 5001–5009, HOST-PACKAGE 5010–5019, LAMBDA-ADAPTERS 5020–5029, BACKEND 5030–5039, ORCHESTRATOR 5040–5049, CI-SITE 5050–5059. Lead does ADR/doc decisions 1, 5, 6 meanwhile. |
| 13:57 | Decisions 1, 5, 6 done (ADRs ACCEPTED + owner notes, ADR 0010, protocol v0.2.0, maintainer confirmed). **ckpt-7** = 9db5317 (fresh-clone verified). ADR 0009 rewritten; draft docs/runbooks/launch.md. |
| 14:09 | Supervisor restart (`--continue`). All 6 agents had stopped mid-task with partial commits in their worktrees; resumed each via SendMessage with deadlines 15:30–16:20. |
| 14:12–14:16 | Merged CI-SITE (ci.yml/site.yml pinned, App manifests, site-deployer + attestation verifier, ADRs 5050–5052), ORCHESTRATOR (budget guard, ADRs 5040–5043), LAMBDA-ADAPTERS (lib, broker, webhook-ingest/hygiene main, ADRs 5020–5025), HOST-PACKAGE (`bun run package`, infra/host release, smoke, ADRs 5010–5013), BACKEND (6 lambdas, ADRs 5030–5036). `E2E_PORT` added (parallel worktrees clashed on 4329). Env name unified to `JOB_QUEUE_URL`. |
| 14:20 | **ckpt-8** = 8109f96 (fresh clone). Workflows now on the build branch. Follow-ups sent: backend/orchestrator/site-deployer wire main.ts to lib; HOST adds `/api/v1/queue`, involvement route, sweeper lease release, expired-lease list. INFRA-HCL got the exact env/IAM contract. |
| 14:24–14:28 | Merged all wiring follow-ups (orchestrator proxy + lib, site-deployer wired + `scripts/site/deploy-manual.sh`, HOST API routes `/api/v1/queue`, `/internal/approvals/involvement`, `/internal/leases/reassignable`, hygiene approvers via involvement, BACKEND six mains wired). **ckpt-9** = a39ed76. |
| 14:28 | Merged INFRA-HCL: `tofu fmt`/`validate` pass for both roots, locks amd64+arm64, `lambda-env.test.ts` checks every REQUIRED_ENV against HCL, ADRs 5001–5004. Lead fixes: intake fallback URI forms, anonymous GitHub reads after the flip (`BROKER_FUNCTION_NAME=none`). **ckpt-10** = 04a7523. |
| 14:35 | `bun run package` builds 11 zips; each loads under node with `handler`. Wrote docs/runbooks/deploy-first-test.md and reconciled launch.md. Gap found and fixed: a replaced API host started with an empty DB → install.sh now runs `litestream restore -if-db-not-exists -if-replica-exists`; launch updates api.env in place. Verified Bun fetch honours HTTPS_PROXY and NO_PROXY. Independent dry-run review of the runbook running. |
| 14:40–14:48 | Security review + runbook dry-run findings dispatched to all six agents. Lead: rate-limit key from `CloudFront-Viewer-Address` / last XFF hop; one orchestrator credential per run (migration v2); ADR 0011 PROPOSED (HMAC v2). |
| 14:49–14:51 | Rewrote deploy-first-test steps 2–6 (pins by PR before packaging, per-App tmpfs files, key import before webhook activation, cloud-init recovery) and launch.md (www CNAME, apex MX/CAA pre-check, VPC resolver, republish via dispatch, origin rollback, proxy window). Merged ORCHESTRATOR (strict IDs, Cf escaping), LAMBDA-ADAPTERS (body-hash dedup, ADR 5026), HOST-PACKAGE (direct S3 for Litestream, longer first-boot waits), CI-SITE (signer from PLATFORM_REPO, MIN_SITE_SHA floor, pointer binding). Suite green (680 unit, 142 e2e). Webhook-ingest IAM + rejected-deploy alarm sent to INFRA. |
| 14:51–14:55 | Merged BACKEND (collector HeadObject cap, Cf stripping, dispatcher NetworkInterfaces, capacity-only on-demand fallback) and INFRA-HCL (boot order, custom SSM policy, KMS Sign only for broker roles, split T1, dedup IAM, rejected-deploy alarm, `api_subnet_az`, apt pin maps). Runbooks aligned to the new variable names. Suite 700 unit + 142 e2e. **ckpt-11** = 6edba9e (fresh clone). All worktrees removed. |

### Session-2 contracts (lead)
- Lambda layout: `infra/lambdas/<name>/main.ts` exports `handler` + `REQUIRED_ENV`; `bun run package` zips every such dir to `dist/lambda/<name>.zip` (handler `index.handler`). Shared adapters in `infra/lambdas/lib/` (workspace `@shrincs/lambdas`). Non-lib agents wrote ports + "not wired" main.ts; wiring happens after LAMBDA-ADAPTERS merges.
- API host release tarball `s3://<artifacts>/releases/api-host/<v>.tar.gz` with `install.sh`; cloud-init writes `/etc/shrincs/api.env` (keys in infra/host/README.md).
- Hostnames: `site_hostnames` (default staging only), `artifacts_hostname`, `launch` bool (apex/www and apex CAA/MX/DMARC only when true).

## Hand-off (session 2, 2026-12-10)

Latest checkpoint: **ckpt-11** (`build/2026-12-10`). `integration` equals it. Suite: `bun run check` (lint, typecheck,
tofu fmt/validate for `infra/bootstrap` and `infra/envs/prod`, 700 unit tests, build, 142 e2e). Use `E2E_PORT` to run
several suites at once.

### What changed in session 2
- **Owner decisions 1–10 applied.** Every session-1 ADR is ACCEPTED, with owner notes. Supermajority rounds to two
  decimals (ADR 0008, 1002). One internal-HMAC implementation (`checker/src/internal-hmac.ts`, delivery IDs
  `^[A-Za-z0-9-]{1,100}$`, cross-check test, ADR 4002). Job quota is 5 per identity per UTC day (4005). The slug is
  `shrincsnet/shrincs.review`, and the protocol is v0.2.0 (templates regenerated, README hash). `@Rob1Ham` is the sole
  CODEOWNER (ADR 0010). The infrastructure decisions are in ADR 0009 and 5001–5004.
- **Infrastructure:** `infra/bootstrap` + `infra/envs/prod`, with one environment and hostname variables (`site_hostnames`,
  `launch`, `enable_runner_fleet`, `enable_orchestrator`, `enable_prelaunch_brokers`, `enable_github`). The API host is
  private behind a CloudFront VPC origin, with ACM only. Egress goes through the squid proxy with per-source
  allow-lists. Policy tests are in `infra/tests/policy`.
- **API host:** stock Ubuntu 24.04 arm64 + cloud-init, then `shrincs-install-release`. The release tarball comes from
  `bun run package`. systemd units, Litestream replication, automatic restore on an empty disk, snapshot/export timers.
- **Lambdas (11):** broker, webhook-ingest (body-hash dedup, ADR 5026), hygiene, merge-queue, reconciler, dispatcher,
  result-collector, reaper, sweeper, orchestrator (hard budget guard, Bedrock-only, dry-run by default) and
  site-deployer (verifies the attestation). They share the adapters and fakes in `infra/lambdas/lib`.
  `lambda-env.test.ts` checks every `REQUIRED_ENV` against the HCL.
- **CI:** `.github/workflows/ci.yml` (pull_request, merge_group, push to main/build/**) and `site.yml` (build →
  attest → `site-current` release). Actions are pinned to the seven given SHAs, and `scripts/test/workflows.test.ts`
  refuses any other. No cloud credentials.
- **GitHub Apps:** the manifests and their README are in `.github/apps/`.
- **Runbooks:** `docs/runbooks/deploy-first-test.md` (staging only), `docs/runbooks/launch.md` (apex/www + public
  flip), and `infra/docs/runbooks/{restore,cutover,key-rotation,kill-switches}.md`.
- **Smoke checks:** `bun run smoke` (+ `phase-exit --phase 1|2`).

### How to deploy
The operator follows `docs/runbooks/deploy-first-test.md` from a fresh clone at the latest `ckpt-*` tag, on the admin
machine, with no agent attached. In order:
1. Bootstrap.
2. Register the GitHub Apps.
3. A single pin PR (Litestream sha256, Sigstore trust roots, apt versions), then package from the merged commit.
4. Targeted apply for the buckets and secret containers, then fill them from tmpfs.
5. The full plan and apply, the VPC origin security group, KMS key import, and activating the webhook.
6. The site (attested, or the manual fallback).
7. `bun run smoke`.

Launch: `docs/runbooks/launch.md`.

### Open PROPOSED ADRs (owner review)
0011 (HMAC v2: per-caller keys plus method/path binding), 5001–5004, 5010–5014, 5020–5026, 5030–5037, 5040–5043,
5050–5052.

### Known gaps
- **The operator must verify these before the first plan:**
  - the Litestream sha256 (`infra/host/pins.json`; the packager refuses until it is set);
  - `site-deployer/trusted-roots.json` (empty, so every deploy is rejected);
  - the apt pins (`api_apt_packages`, `proxy_apt_packages`);
  - the state-bucket name / account ID in `backend.tf`;
  - Bedrock model ARNs and prices (orchestrator policy).
- **IAM:** `${ec2:InstanceId}` in the runner-io policy is UNVERIFIED. A launch refused for lack of
  `spot-instances-request/*` permission fails loudly instead of falling back.
- **Site-deployer:** the uploader check expects `github-actions[bot]`; confirm the login on the first real release.
  Attestations on a private repo need GitHub Enterprise Cloud; otherwise use `scripts/site/deploy-manual.sh` until the
  public flip. A stale `site-current` pointer stops deploys until a newer one is published.
- **Lambda runtime:** undici needs Node ≥ 22.19 and zstd ≥ 22.15. Check the nodejs22.x minor version at deploy time.
- **Site build:** the API snapshot fetched at build time (`API_SNAPSHOT_URL`) has no integrity check.
- **Discussions:** the GraphQL path is not wired. Hygiene creates no Discussions (ADR 5025), and the orchestrator
  refuses Discussion labels.
- **HMAC v1** signs `ts.delivery.body` only (no method/path binding), with one shared key. Hardening is ADR 0011.
- **Webhook-ingest:** if a route succeeds but its marker write fails, that route runs again, so consumers dedup on
  `delivery`.
- **Not run here (operator/owner):** `tofu plan`/`apply`, App creation, DNS, secret upload, protocol signing, the public flip.


## Session 3a (2026-12-10, verified pins)

- **Changed (05be2f0):** `infra/host/pins.json` Litestream 0.3.13 linux-arm64 sha256
  `9585f5a508516bd66af2b2376bab4de256a5ef8e2b73ec760559e679628f2d59` (operator-checked ~15:10Z: official
  `benbjohnson/litestream` v0.3.13 release, uploaded by `github-actions[bot]` 2023-10-24, 8,828,938 bytes; the
  local copy in /work/inputs matched both). apt defaults in `envs/prod` and the `web-host`/`egress-proxy` modules:
  `sqlite3` `3.45.1-1ubuntu2.12`, `zstd` `1.5.5+dfsg2-2ubuntu0.1`, `squid` `6.14-0ubuntu0.24.04.5` (noble-updates/
  noble-security arm64 Packages indexes on ports.ubuntu.com). UNVERIFIED notes replaced with date and source in the
  HCL, `infra/README.md`, `infra/host/README.md`, ADR 5011 and `docs/runbooks/deploy-first-test.md` §3.1/§3.3.
  `package-host.test.ts` now requires a real Litestream digest. The tfvars examples don't repeat the apt pins.
- **Litestream 0.3.13 is a TOFU pin:** the release publishes no checksums file and GitHub records no asset digest.
  Litestream 0.5.x publishes checksums; whether to move to it (and to its config format) is a **session-3 decision**.
- `bun run package -- --litestream /work/inputs/...` built the API host release and all 11 Lambda zips (`dist/` not
  committed).
- **Checkpoint:** 05be2f0 passed `scripts/checkpoint-verify.sh` in a fresh clone (700 unit, 142 e2e, ALL CHECKS PASSED). **ckpt-13** = the commit that adds this entry (doc-only on top of 05be2f0, verified again before tagging).
- **Noted, not fixed:** the operator re-checks the apt pins on the day of the plan (the archive keeps only the newest
  revision). The other known gaps from the session-2 hand-off (trusted roots, backend account, Bedrock ARNs, ...)
  are unchanged.

## Session 3 (2026-12-10, fixes from the first staging deploy, `main` readiness)

Next checkpoint tag: `ckpt-14`. Briefs: `/tmp/briefs3/*.md` (copy in `/work/briefs3`).

| Time (UTC) | Event |
|---|---|
| start | Read hand-offs and both runbooks. Launched 4 worktree agents: A LAMBDAS-API (reconciler ids, refresh replay window, hygiene base-missing; ADRs 5060–5069), B HOST-EDGE (proxy readiness race, sshd, site 404; 5070–5079), C MAIL-BUDGET (budgets, MX/DMARC, mail forwarder; 5080–5089), D GITHUB-CI (bot manifest merge_group, workflows on main, rulesets checklist, creating-main runbook; 5090–5099). Lead: runbook gaps (#8), management account skip, Litestream 0.5 ADR, launch.md. |
| +10 min | Lead: cb26842 runbook gaps (#8 except App README redirect note, owned by D until merge), ADR 0012 (management account off-limits, ACCEPTED), ADR 0013 (Litestream 0.5, PROPOSED). Policy + script tests green. Pending lead: launch.md budgets/MX after C, App README UNVERIFIED redirect note after D, infra/host/README Litestream line after B. |
| +25 min | Merged D GITHUB-CI (e7519f0; ADRs 5090–5092, creating-main.md, `phase-exit --phase 2 --post-main`). Lead 78ae59e: creating-main step 6a (trust-roots PR is the first main merge, then repackage + apply), rulesets only after main is default, loopback redirect verified. Hand-off note: once B2 is on, only maintainers push `build/**`. Sent A the webhook-ingest workflow_dispatch site trigger. |
| +40 min | Merged B HOST-EDGE (fd0ada9; ADRs 5070–5072: readiness gate, ssh masked, site 404 via Lambda@Edge `edge-not-found`) and A LAMBDAS-API (b89be73; ADRs 5060–5062: int64 delivery ids as strings, reconciler failure handling, re-sync through broker-reconciler, 60 s refresh replay + reuse revokes session, base-missing). Unit suite 776 green. Runbook text for both added (4388878). Waiting on C. |
| +60 min | Merged C MAIL-BUDGET (378fe47; ADRs 5080–5083, `infra/envs/mail`, `mail-forwarder`, `infra/docs/runbooks/mail.md`); one README conflict resolved (both sides kept). Independent review of auth/boot/edge: no high findings; fixed device-poll stale replay, SSM-agent restart on first-boot re-run, dpkg lock wait; lambda-env test now covers `edge-not-found` (merge interaction B×C caught by the fresh-clone run). |

## Hand-off (session 3, 2026-12-10)

Latest checkpoint: **ckpt-14** (`build/2026-12-10`; `integration` equals it). Suite: `bun run check` (lint, typecheck,
tofu fmt/validate for **every** root under `infra/bootstrap` and `infra/envs/*`, ~820 unit, build, 142+ e2e).
`bun run package` now builds 13 Lambda zips (new: `edge-not-found`, `mail-forwarder`).

### What changed in session 3
- **Staging failures fixed (operator report items 1–7):**
  1. *Reconciler:* hook delivery IDs travel as exact decimal strings (GitHub → broker → reconciler → broker). Deduced
     cause: IDs above 2^53 that `JSON.parse` rounds, so the broker's safe-integer check refused them (the only value
     consistent with "list ok, redeliver refused"; confirm on staging, see below). Per-delivery failures no longer
     abort the run; the run saves its checkpoint and throws one summarised error only when something is really
     broken. Re-sync goes through `broker-reconciler` (`list-lease-unverified`); `RESYNC_BROKER_FUNCTION_NAME` and
     `reconciler.resync-disabled` are gone. Reconciler async retries off. ADR 5061.
  2. *First boot:* `shrincs-first-boot` (re-runnable) waits until the proxy **allows** every needed host (403/407/5xx
     = not ready, 600 s cap), verifies the pinned apt packages (retries, dpkg lock wait, fails loudly), and
     `install.sh` starts Litestream and both timers before the API. Squid no longer starts with Ubuntu's default
     config (closed port until the allow-list is loaded). User data is gzip'd (it passed 16 KiB). ADR 5070.
  3. *sshd:* `ssh.socket` and `ssh.service` disabled and masked on the API host and the proxy;
     `/usr/local/sbin/shrincs-check-no-ssh` is phase-1 evidence. ADR 5071.
  4. *Site 404:* Lambda@Edge `edge-not-found` (origin-response, default behaviour only) turns S3's 403/404 into the
     site's `404.html` with status 404 and noindex; API, `/findings/FND-*`, `/data/*` and artifacts untouched.
     `bun run smoke` checks `/nope-404`. ADR 5072.
  5. *Bot manifest:* `merge_queues: read` added (key name UNVERIFIED), the event→permission map is tested. Live App
     owner steps: `.github/apps/README.md` "Adding Merge queues to an already registered bot". ADR 5090.
  6. *Refresh replay:* 60 s, once, only while the returned tokens are still current; any other reuse of a retired
     refresh token revokes the session (`refresh_retired`, schema v3, auto-migrates). Device-poll replays use the
     same "still current" check. ADR 5060.
  7. *Missing `main`:* hygiene, sweeper and merge-queue log `<fn>.base-missing` (warn) and return cleanly. ADR 5062.
     webhook-ingest also triggers the site-deployer for `workflow_dispatch` runs of `site.yml` on `main`.
- **Runbook gaps (item 8):** `tofu init -lockfile=readonly` everywhere; bootstrap state migration via gitignored
  `infra/bootstrap/backend_override.tf` (copy the `.example`); secret containers and the artifacts bucket by fixed
  name after the targeted apply; Litestream has no checksums file (TOFU, ADR 0013); loopback `redirect_url` verified;
  5.4 = owner sets the URL and ticks Active only.
- **Owner decisions:** $3,000 account budget, alerts only at $500/$1,000/$2,000/$3,000; `budget_hard_ceiling_usd`
  3000; root `llm_monthly_cap_usd` (default 1000) feeds the Bedrock budget and the orchestrator cap; a policy test
  keeps every budget action away from the site, API host, DNS and webhook path (ADR 5080). Null MX removed, no HCL
  touches MX/DKIM/apex TXT, DMARC `v=DMARC1; p=reject; adkim=s; rua=mailto:ops+dmarc@shrincs.review;` created
  without overwrite (ADR 5081). Mail forwarder Lambda + separate root `infra/envs/mail` importing the operator's
  rule set, bucket(+policy) and topic (ADRs 5082, 5083; runbook `infra/docs/runbooks/mail.md`). Management account
  off-limits, step 1.2 skipped (ADR 0012, ACCEPTED). Litestream stays 0.3.13 (ADR 0013, PROPOSED).
- **`main` readiness:** `site-publish` never moves the `site-current` tag (assets only; ADR 5091); full `check` skips
  `merge_group`; ruleset M squash-only, T1-site-current bypass maintainers only, ordered manual checklist in
  `infra/modules/github/README.md` tied to HCL and `ci.yml` by tests (ADR 5092); squash setting must be "Pull request
  title and commit details" (keeps trailers). New `docs/runbooks/creating-main.md` and
  `bun run smoke -- phase-exit --phase 2 --post-main`.

### What the operator must re-apply on staging
From a fresh clone at `ckpt-14`, `bun install --frozen-lockfile`, `bun run package -- --litestream …` (a new API host
release and 13 zips), upload the release, then:
1. **bootstrap** (`tofu init -lockfile=readonly` with `backend_override.tf`): `aws_budgets_budget.monthly` **update in
   place** ($3,000, four alerts). Nothing else.
2. **envs/prod** plan — expect exactly:
   - **replace** `module.egress_proxy.aws_instance.proxy` (user data): a few minutes without egress for the private
     hosts. Schedule it.
   - **add** `module.web_host.aws_iam_role.edge_not_found`, `aws_iam_role_policy.edge_not_found`,
     `aws_lambda_function.edge_not_found`; **update in place** `module.web_host.aws_cloudfront_distribution.site`
     (one Lambda association; 10–20 min propagation).
   - **add** `module.github_app_broker.aws_lambda_function_event_invoke_config.reconciler`.
   - **update in place** (new zips): `module.github_app_broker.aws_lambda_function.broker[*]`, `…fn["reconciler"]`,
     `["hygiene"]`, `["sweeper"]`, `["merge-queue"]`, `["webhook-ingest"]`, `module.web_host.aws_lambda_function.deployer`.
     Deploy broker and reconciler together (the broker now returns string IDs).
   - **no change** to `module.web_host.aws_instance.api` (user data ignored), no Route 53 changes with `launch=false`.
   - Stop if anything else is replaced or destroyed.
3. **API host in place** (SSM): mask ssh, install missing `sqlite3`/`zstd` pins, `systemctl enable --now
   shrincs-snapshot.timer shrincs-export.timer`, then `sudo /usr/local/sbin/shrincs-install-release <new version> <sha>`
   (auth change + install.sh fix). Or replace it: `tofu apply -replace=module.web_host.aws_instance.api` (restores
   from Litestream) — that also gets `shrincs-first-boot` and `shrincs-check-no-ssh`.
4. **Confirm the reconciler cause:** `aws lambda invoke --function-name shrincs-review-broker-reconciler --payload
   '{"action":"list-deliveries"}' …` and look at the `id` values (strings now). If they are below 2^53 the cause was
   something else; the new logs (`reconciler.redeliver-refused` / `-failed`) will say what.
5. **envs/mail** (new root, optional, after the SES sandbox step): `infra/docs/runbooks/mail.md` steps 1–4. First plan:
   5 to import, 7–8 to add, 0–3 to change, **0 to destroy**.
6. Owner: live bot App gets Merge queues: Read + Merge group event, and accepts it on the installation.
7. Re-run `bun run smoke` and phase-exit 1/2; new evidence: `shrincs-check-no-ssh` on both hosts, `/nope-404` → 404.

### Creating `main` (summary; full steps in `docs/runbooks/creating-main.md`)
1. OWNER sets the repo variables first (creating `main` starts the first `site` run).
2. OWNER creates `main` at the `ckpt-14` commit and makes it the default branch.
3. `ci` and `site` run on the push; `site-current` release exists with `site.tgz` + attestation.
4. OWNER accepts the bot's Merge queues permission.
5. OWNER applies repo settings + rulesets M, B1, B2, T1×2 (only after `main` is default; M targets the default branch).
6. First PR on `main`: pin the Sigstore trust roots (`trusted-roots.json` is empty in the checkpoint), merge through the
   queue, repackage, apply (site-deployer zip only). Then the deployer logs `site-deployer.deployed`.
7. Phase-2 post-main: T0 PR → `shrincs-gate` failure `no-lease`; leased PR passes through the merge queue; squash
   commit carries the trailers; `*.base-missing` stops; `bun run smoke -- phase-exit --phase 2 --post-main`.
Once B2 is on, only maintainers can push `build/**` to GitHub.

### Open PROPOSED ADRs
0011, 0013, 5001–5004, 5010–5014, 5020–5026, 5030–5037, 5040–5043, 5050–5052, **new:** 5060–5062, 5070–5072,
5080–5083, 5090–5092. (0012 is ACCEPTED, owner decision.)

### Known gaps
- Reconciler root cause is deduced, not observed (step 4 above confirms it).
- UNVERIFIED GitHub details: manifest key `merge_queues`; whether `enqueuePullRequest` needs Merge queues write for
  `broker-merge`; whether the merge queue uses the repo squash setting; `github-actions[bot]` uploader login.
- `ci-merge-group` is not a required check (only `shrincs-gate`); merge-queue min group size 1 vs REQ-751's batching
  (owner options in ADR 5092).
- Lambda@Edge: origin-response request fields and in-place header edits not checked on AWS; a real S3 403 (broken
  OAC) now looks like a 404; removing the function later takes hours (edge replicas).
- Boot scripts tested against stubs, not a real Ubuntu boot. Unreachable hosts mean up to 2×10 min waits; the
  install health wait can run long; on the proxy `policy-rc.d` is removed only in runcmd.
- The refresh replay cache is in memory: a retry across an API restart revokes the session, and the client signs in again (now noted in ADR 5060).
- Mail: lock file for `envs/mail` copied from bootstrap (registry unreachable here); operator must check the rule's
  object prefix/KMS key and recipients; a Lambda retry after SES accepted can duplicate a message; the forwarder Errors
  alarm mails through the forwarder, so keep the raw SNS subscription until that alarm is tested.
- Orchestrator still resolves `main` with a plain `getRef` (off until phase 5).
- `MIN_SITE_SHA` must be a commit already on `main`, otherwise the deployer errors instead of rejecting.
- Earlier gaps unchanged: Bedrock ARNs/prices, `${ec2:InstanceId}` in runner IAM, snapshot integrity at site build,
  Discussions not wired, HMAC v1 (ADR 0011).

## Session 4 (2026-12-10, production launch follow-ups)

Next checkpoint tag: `ckpt-15`. Kickoff: `/work/kickoff/KICKOFF.md`. Several supervisor restarts cost ~35 min; no
worktree agents used.

| Time (UTC) | Event |
|---|---|
| ~19:00 | Start. Item 1 cause: `GitHubClient.request` parsed any body whose content-type *contains* `json`; GitHub labels raw file bodies `application/vnd.github.raw+json`. Fixed (e9517ae). |
| ~19:50 | Items 2–5 committed (f519d2c ADR 0014, 69e0b76 ADR 5005, signing text, first-boot apt + runbooks). `bun run check` green (826 unit, 142 e2e). |

## Hand-off (session 4, 2026-12-10)

Latest checkpoint: **ckpt-15** (`build/2026-12-10`; `integration` equals it).

### What changed
1. **hygiene / merge-queue crash (item 1).** `infra/lambdas/lib/github.ts`: new `isJsonBody()` parses only
   `application/json` and `+json` types that are not GitHub's raw/html/text/diff/patch renderings;
   `getFileContent` always reads text and returns `undefined` only for a JSON listing (directory). Every test fake
   that serves file contents now uses the real `application/vnd.github.raw+json; charset=utf-8`; the new tests
   (YAML starting with `#`, a `.json` file, a directory) fail on the old code. The orchestrator and hygiene's
   policy loader use the same path, so they were affected too.
2. **graph-curation PRs fail `unit` (item 2).** ADR 0014 (PROPOSED): the seed generators are bootstrap-only.
   Their R0 output is frozen in `scripts/seed/SEED-R0.sha256` (240 files, equal to `ckpt-14`); `seed.test.ts`
   checks the generators against that manifest and checks live nodes/tasks/pins only for invariants (with
   `bun run validate` as the full gate). Re-running a generator skips files changed since the seed unless
   `--force` (`scripts/seed/guard.ts`). The same conflict existed for `triage` (tasks) and `baseline-update`
   (pins); both resolved the same way. **PR #3 needs a re-run of `check` after this is on `main`** (rebase or
   merge `main` into it).
3. **KMS permanent diff (item 3).** ADR 5005 (PROPOSED): `aws_kms_external_key.app` no longer sets `enabled`
   (Optional+Computed in the provider), so a PendingImport key and an imported key both plan clean. Policy test
   added. UNVERIFIED here: no `tofu plan` against AWS in this session.
4. **Protocol signing text (item 4).** `protocol/README.md` §Signing describes the two marks (owner-signed git
   tag; minisign signature + key) without claiming either state; root `README.md` table row; `/join` says
   "Tagged original"; `/status` says "not published yet" for a null minisign key. `/api/v1/status` only returns
   `minisign_pubkey: null` (no text claim, unchanged). A test refuses "unsigned/untagged" claims in those files.
5. **Proxy first boot (item 5).** Runbooks: launch step 19 and new `deploy-first-test.md` § "Egress proxy
   replacement window" (up to 20 min, private hosts off SSM, how to watch via console output). Both cloud-inits
   write `/etc/apt/apt.conf.d/90shrincs-boot` before the package step: no translations, AppStream or
   command-not-found indexes, 5 retries, 30 s timeout. Pins and package selection unchanged; the speed-up is not
   measured. Not done (ideas): a regional EC2 mirror (`<region>.clouds.ports.ubuntu.com`) would need allow-list
   and readiness-probe changes; a pre-baked AMI conflicts with "stock Ubuntu + cloud-init".

### Plan changes to expect on production (envs/prod, normal plan without `-exclude`)
- **replace** `module.egress_proxy.aws_instance.proxy` (user data: the apt conf file). **This is another proxy
  window (≤ 20 min, private hosts off SSM).** Schedule it, or hold this one change back by applying with
  `-exclude=module.egress_proxy.aws_instance.proxy` until a quiet hour (nothing else depends on it in this change).
- **update in place** `module.github_app_broker.aws_lambda_function.broker[*]` (6): `source_code_hash` only
  (code already uploaded by the operator; same package).
- **update in place** (new zips; `lib/github.ts` changed): the Lambdas whose sources import the GitHub client —
  `…fn["hygiene"]`, `["merge-queue"]`, `["sweeper"]`, `["dispatcher"]`, `["result-collector"]`,
  `["orchestrator"]` (if enabled), `module.web_host.aws_lambda_function.deployer`, and `broker[*]` (which then
  also clears their stale hash). Others (reconciler, webhook-ingest, reaper, …) should not move; compare the zip
  hashes from `bun run package` with the deployed ones. Only `source_code_hash` should change.
- **no change** to `aws_kms_external_key.app["orchestrator-1"]` / `["bot-1"]` (the permanent diff is gone; stop
  if either shows a change other than nothing).
- **no change** to `module.web_host.aws_instance.api` (user data is ignored there; the apt conf reaches the API
  host only on a replacement).
- Stop if anything else is replaced or destroyed. bootstrap, envs/mail: no change.

### API host release
**Not needed.** Nothing under `api/` or `infra/host/` changed; the `/status` and `/join` wording is site-only.
Re-deploy the **site** from the next attested `site-current` (or `deploy-manual.sh`) to publish the new text.

### Open PROPOSED ADRs
Previous list plus **0014, 5005**.

### Known gaps (new)
- KMS fix and the apt speed-up are unverified against AWS/Ubuntu.
- The seed manifest is checked by test only; nothing stops a maintainer from editing it in a PR (it is CODEOWNERS
  territory via `scripts/**`, platform paths).

## Session 5 (2026-12-10, minisign, trust-roots test, leftovers)

| Time (UTC) | Event |
|---|---|
| 19:58 | Bundle `main-367cb3c.bundle` sha256 `dbdfd704…a862b4` OK. `367cb3c` parent = `ckpt-15` (11086ed), only `infra/lambdas/site-deployer/trusted-roots.json` (2 roots: Sigstore public-good + GitHub). `build/2026-12-10` and `integration` fast-forwarded to it, no rewrite. |
| 20:01 | Session-5 changes in `8eeac04` (one commit, descends from `367cb3c`). |

### What changed
- **Trust-roots test** (`infra/lambdas/test/site-deployer.test.ts`): it no longer requires empty roots. Every entry
  must be a Sigstore `TrustedRoot`. Once non-empty, the roots must give at least one CA and one tlog. `main`'s red
  `check` is fixed. The runbooks (deploy-first-test §3.2, creating-main 6a) describe both states and say to run
  `bun run test`.
- **minisign:** byte copies of the owner's files. `protocol/shrincs-protocol.pub` (key ID `C1DA24EE77117EA2`),
  `protocol/protocol.txt.minisig`, and `protocol/versions/protocol-v0.2.0.txt.minisig`. The key is in
  `README.md`, `protocol/README.md` (with how to check) and `config/project.json` (`minisignPubkey`).
  `api/src/server.ts` and `infra/host/src/hostctl.ts` (export) use it when `MINISIGN_PUBKEY` is unset, so
  `/api/v1/status` `protocol.minisign_pubkey` carries it. The site's `/join` and `/status` fall back to the config
  value when the snapshot has null. Test (`scripts/test/seed.test.ts`): Ed25519 verification of the signature over
  `versions/protocol-v0.2.0.txt`, and of the trusted-comment global signature, with the committed key. It also
  checks the key ID, the copies are identical, and the README/config match.
- **PR template:** `protocol_version: 0.2.0`. A test ties it to `protocol.txt` `Version:` and `config.protocolVersion`.
- **Squash trailers:** see ADR 5093 (PROPOSED), with notes in ADR 5092 and `infra/modules/github/README.md`.
  The documented preset "PR title and commit details" changes only the title (`PR_TITLE`). The body is
  `COMMIT_MESSAGES` either way, so it would not have kept `Signed-off-by` with `Agent`/`Task`. No preset does.
  Operator: still set the documented preset (stable ` (#n)` titles), and change nothing else. Hygiene gates PR
  commits (also in merge groups), not the squash commit, so merges are not blocked. Accept the split shape on
  `main`. Follow-up: the post-main trailer audit and the squash-shape test should accept it.

### Production
- **site-deployer zip: no change.** `trusted-roots.json` and the deployer sources are unchanged since `367cb3c`.
  The 6a plan/apply for the pinned roots is still the owner's step from creating-main.md.
- **API host release: yes, a new release.** `config/project.json` (packaged as `content/config/project.json`) and
  `api/src/server.ts` changed, so the release changes. Until it is rolled out, `/api/v1/status` keeps
  `minisign_pubkey: null`. Alternative with no release: set `MINISIGN_PUBKEY` in the host env. No OpenTofu change
  beyond what the release process already does (no `infra/modules` HCL changed).
- **Site pages that change:** `/join` (signing key) and `/status` (minisign public key) show the key after the next
  site build, even before the API release, through the config fallback. No other page's output changes. The new
  files are in the repo (GitHub), not on the site.

### Open PROPOSED ADRs
Previous list plus **5093**.
