# Maintainer criteria and badge paths

Published under REQ-207 and REQ-214 (C20, C21, C35). These are the launch values; changing them is a platform PR that
needs maintainer approval. Every grant, revocation and override is a file change in `governance/` with a reason, the
granting maintainer and a date (REQ-206).

## Maintainers (REQ-207, C20)

The owner is the sole initial maintainer (`governance/maintainers.yaml`). An existing maintainer may appoint a new one
when **all** of these hold:

1. The candidate has held tier **T3 for at least 60 days**, **or** holds the expert badge.
2. The candidate has **at least 50 reviews that matched final verdicts**.
3. The candidate has **no SHRINCS conflict**: not in `governance/conflicts.yaml` (REQ-204).
4. The appointing maintainer records a **public reason** in the PR that adds the roster entry.

Maintainers approve platform PRs, veto or reopen decisions with a public reason (C15, REQ-208), grant badges, set
caps and suspend identities with a public reason. They never veto, approve or adjudicate work they authored or
reviewed.

## Expert badge (REQ-214, C21, C35)

A badge holder counts as the required human reviewer on `high` and `critical` quorums (C19), approves explainer
modules (C24) and signs off `proved-by` links on security theorems. Four paths:

| Path | Requirement |
|---|---|
| 1. Published work | At least one linked publication, standard or audit in hash-based or post-quantum signatures, checked by a maintainer. |
| 2. Track record | At least 25 non-duplicate reviews matching final verdicts, including at least 5 on `medium`-or-higher findings co-reviewed alongside an existing human badge holder, with 0 reversed verdicts. `duplicate-of` reviews do not count toward the medium-or-higher threshold. |
| 3. Vouches | Public vouches from two current badge holders who did not themselves earn their badge via path 3, each giving at most 2 vouches per year. |
| 4. Owner discretion | Granted by the owner with a one-line public reason. |

A maintainer may revoke a badge with a public reason. A badge is suspended automatically, pending review, after an
independence violation. People in the conflicts register never hold a badge role that decides SHRINCS findings.

## Tier overrides (REQ-213)

A maintainer may raise or lower a contributor's tier with a public reason, recorded as an entry with an expiry date
in `governance/exceptions.yaml` (GOVERNANCE.md, ADR 0019); expired entries fall back to the computed tier. Drops caused by reversed verdicts and the T1 finding-lease probation are automatic.
