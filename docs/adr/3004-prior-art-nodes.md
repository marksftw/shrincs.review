# 3004 — Upstream prior-art items as CON- nodes

Status: ACCEPTED (owner, 2026-12-10)
Date: 2026-12-10
Spec references: REQ-1215 ("upstream prior-art graph nodes"), REQ-1218, 01 §11.4, 02 §1, §5.1, §6.4 step 5

## Context
Day-1 seeding must include prior-art nodes for known upstream TODOs and issues, used for deduplication. `QST-` nodes
require a Discussion URL, asker and answer state (questions asked here), which upstream TODOs do not have.

## Decision
Record them as `CON-prior-art-<slug>` concept nodes that `cites` the relevant SPC- node and PIN. Upstream issues and
PRs are written as code spans (`SHRINCS/shrincs-bip` issue 29), never as clickable links. Items: test-vector TODO
(L3245), optimised implementation TODO (L3256), security-proof issue 29, draft PR 82, and PR 156 (repository not
stated in docs/02; marked unverified).
