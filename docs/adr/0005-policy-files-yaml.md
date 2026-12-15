# 0005 — Policy files are YAML under `policy/`

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: 01 §7.1 (`policy/` holds quorum, severity, points, tiers, leases, rates, paths, labels, link types), REQ-323, REQ-547, REQ-603, REQ-5101

## Context
The spec names the policy topics but not a file format.

## Decision
One YAML file per topic (`policy/<topic>.yaml`), each with a `version` string (for example `quorum-1`) recorded in
derived outputs and ledger entries (REQ-312). Points are stored as integer centipoints (§9.1). Two extra files were
added: `dispatch.yaml` (REQ-543 ordering), `content-lint.yaml` (REQ-576 allow-list and patterns) and `quotes.yaml`
(REQ-314 limits). Parsing uses the YAML 1.2 core schema with no custom tags.

## Consequences
The checker, API and site all load the same files via `checker/src/policy.ts`.
