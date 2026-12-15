# 5004 — Lambda packaging, feature switches, brokers and the shared HMAC secret

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 B, C, D, E, §3.2, §4.2; owner decisions (session 2)

## Context
The Lambdas are built outside OpenTofu and the first deploy must work without the runner fleet or the
orchestrator. There is no `zip` binary on the admin box.

## Decision
- **Packaging.** Every function is `nodejs22.x`, `arm64`, `index.handler`, from
  `${var.lambda_dist_dir}/<name>.zip` (default `../../../dist/lambda`, repo-root `dist/lambda`).
  `source_code_hash = fileexists(p) ? filebase64sha256(p) : null` keeps `validate` and `plan` working without
  zips; a `check` block warns at plan time when a base-deploy zip is missing.
- **Environment.** Each function gets exactly its `REQUIRED_ENV` (plus optional settings); `AWS_REGION` is never
  set (Lambda reserves it). `tests/policy/lambda-env.test.ts` parses each `main.ts` and fails on a missing key.
  A queue of a disabled module is passed as `disabled`.
- **Switches.** `enable_runner_fleet` and `enable_orchestrator` default `false` (modules with `count`);
  `enable_github` default `false`; `enable_prelaunch_brokers` default `true`.
- **Brokers: one per caller.** One `broker.zip` deployed per caller with a fixed scope in its environment and
  a resource policy for exactly one caller role: hygiene, merge, reconciler (`BROKER_MODE=reconciler`), sweeper,
  dispatcher and collector (fleet), webhost and deployer (pre-launch), orchestrator (orchestrator App).
  `broker-backup` is disabled. Names are deterministic (`shrincs-review-broker-<caller>`) so callers build ARNs
  without a dependency cycle. `KMS_KEY_ID` is the App key **alias**, so a rotation only moves the alias. A
  precondition requires the App ID and installation ID of every enabled broker.
- **Sweeper** runs in the base deploy (github-app-broker), hourly, with its own broker.
- **Shared internal HMAC secret.** One empty container `shrincs-review/internal-hmac`, readable by the API host
  (`INTERNAL_HMAC_KEY`) and the internal callers. All secrets are empty containers; values are set from the
  admin box and never enter state.

## Consequences
- After `enable_prelaunch_brokers = false`, the site-deployer's `BROKER_FUNCTION_NAME` names a function that no
  longer exists; the deployer must not need it once the repository is public.
