# ADR 5005: `aws_kms_external_key.app` leaves `enabled` unset

Status: PROPOSED
Date: 2026-12-10 (session 4)

## Context
`module.github_app_broker.aws_kms_external_key.app` set `enabled = true`. A key created without key material
(`orchestrator-1`: there is no orchestrator App yet) is `PendingImport`; AWS cannot enable it, so every plan
showed `enabled: false -> true` and an apply would fail. The operator had to use `tofu plan -exclude=…`, which
also excluded the six `broker[*]` Lambdas depending on the key.

## Decision
- `enabled` is not set. It is Optional+Computed in the provider (hashicorp/aws 6.x docs: "Keys pending import can
  only be false. Imported keys default to true"), so OpenTofu records the real state: `false` while
  PendingImport, `true` after `aws kms import-key-material`. Neither state plans a diff.
- Disabling a key stays an out-of-band action (`aws kms disable-key`, kill-switches / key-rotation runbooks);
  a later plan does not re-enable it, which is the safe direction for a kill switch.
- Policy test `decisions.test.ts` refuses a pinned `enabled` or any key material in the resource.

## Consequences
- First normal production plan after this change: `aws_kms_external_key.app["orchestrator-1"]` and
  `["bot-1"]` show no change. The six `broker[*]` Lambdas show an in-place update of `source_code_hash` only
  (their code already matches `broker.zip`, uploaded by the operator).
- UNVERIFIED on AWS here (no plan run in this session): that the provider's refresh of a PendingImport key yields
  no diff with `enabled` unset. The operator confirms on the plan.
