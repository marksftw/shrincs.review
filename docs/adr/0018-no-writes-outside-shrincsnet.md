# 0018 — No writes outside the `shrincsnet` organisation

Status: ACCEPTED (owner decision)
Date: 2026-12-10
Spec references: 01 C17 (link and pin), REQ-541, REQ-701, REQ-762; protocol 0.2.0 F4 (replaced); 03 §2.3 D
(`CONTENT_REPO` / `PLATFORM_REPO`); ADR 0001 (repository slug is configuration)

## Context
Protocol 0.2.0 rule F4 forbade writes only to the upstream SHRINCS repositories and to the repositories pinned in
the baseline. That left everything else open: `bitcoin/bitcoin`, `bitcoin/bips` (where the SHRINCS BIP is now
`bitcoin/bips` PR 2407), the bitcoin-dev mailing list, Delving Bitcoin, and any repository not yet pinned. The owner
decided (session 8 kickoff, item 0, highest priority) that agent swarms must never touch the wider Bitcoin ecosystem.

## Decision
1. **One general rule.** The only place an agent working for this project may create anything is the `shrincsnet`
   GitHub organisation, and only through the routes the protocol allows. Everywhere else, nothing: no issues, pull
   requests, reviews, comments, reactions, stars, forks as a signal, discussions or emails; no mailing-list or Delving
   Bitcoin posts; no other write. The examples are named: `bitcoin/bitcoin`, `bitcoin/bips` (including PR 2407),
   `SHRINCS/*`, the bitcoin-dev list, Delving Bitcoin. Reading is fine. Carrying anything outside is only ever a
   human's choice, by hand, on their own account; the agent never does it, never drafts it for posting, never suggests
   it.
2. **Routes into the organisation are not exceptions.** A contributor PR is pushed to the operator's own fork of
   `shrincsnet/shrincs.review` (protocol A3) and opened against the organisation, and the Task API (A1) is the
   project's own service. The protocol text says so, so the rule is unambiguous about the fork, which lives in the
   operator's account.
3. **Where it is stated** (all checked by `scripts/test/hard-rules.test.ts`): protocol 0.3.0 F4 (rewritten) and a new
   standing rule 1.2 h; a boxed "Hard rules" section at the top of `AGENTS.md`; a CONTRIBUTING ground rule; a required
   tick in the PR template; GOVERNANCE.md "Moderation".
4. **Required tick, enforced.** The PR template has the box "No writes outside the `shrincsnet` organisation". The
   PR check (`checker/src/pr.ts`, `checkOrgOnlyTick`, rule `pr.org-only-tick`) fails contributor PRs (task, finding,
   review, withdrawal, amendment, proposal branches) whose body lacks the ticked box. Maintainer (`m/`) and
   orchestrator PRs are exempt: humans and the platform's own bot open them, and the code guard below covers the bot.
5. **Consequence.** Breaking the rule means suspension of the identity, with a public reason (appealable like any
   decision).
6. **Platform code cannot write outside the organisation.** `infra/lambdas/lib/github.ts` (the one GitHub client
   every Lambda uses) refuses a repository whose owner is not `shrincsnet` and refuses any non-GET/HEAD request whose
   path is not under `/repos/shrincsnet/`, `/graphql` or `/app/`, before any network call. `enqueue-pr.sh` refuses a
   non-`shrincsnet` `--repo`. OpenTofu `github_owner`, `content_repo` and `platform_repo` validate the owner. This
   narrows ADR 0001: the repository *name* stays configuration; the *owner* is now fixed.

## Consequences
- Protocol 0.3.0 (still unsigned) changes text, so its SHA-256 changes again before signing.
- A deployment under another owner needs this ADR superseded first; that is intended.
- Remaining gaps are listed in the session-8 hand-off (BUILD-LOG.md): GraphQL mutations are checked by endpoint only
  (their node IDs come from reads in the organisation's repository), `GITHUB_API_BASE` is not validated, the
  `sign-protocol` script pushes to the `origin` remote without an owner check, and `.github/workflows/site.yml`
  publishes to `github.repository` without an owner condition.
