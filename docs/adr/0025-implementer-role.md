# 0025 — The Implementer role: context and voice, no keys to the kingdom

Status: ACCEPTED (owner decision for the role, its rights, its limits and private reservations, 2026-12-11; design
choices marked **[design]** are the build agent's and open to change)
Date: 2026-12-11
Spec references: REQ-204 (conflicts register), REQ-611/612/614 (audit log, export, rebuild), protocol 0.3.0 Part 8
(untrusted envelopes), F4; ADR 0016 (follow-ups and proposed leads), ADR 0018 (no writes outside the organisation),
ADR 0019 (no self-declarations; the maintainer-curated register remains), ADR 0029 (MCP server, numbered 0024 until session 12b)

## Context
The review exists to help the people who write SHRINCS and its implementations (BIP authors; implementers in
`shrincsnet/bitcoin-dev`, BDK, wallets and libraries) get problems clarified in public, fixed and shipped. Until now
the only channel for them was the conflicts register: people on it may read, submit findings and post a labelled
author response, but never count toward a quorum or hold a deciding role. The owner asked for a richer, explicitly
non-deciding role.

## Decision

### Membership
1. **Active roster (owner).** `governance/implementers.yaml`: GitHub numeric `id`, `login`, `scope` (baseline pin keys
   such as `bip`, `bip-impl`, `net-node`, `net-wallet`), `affiliation`, `granted_by`, `granted_at`, `expires`. Changed
   only by a maintainer-approved platform PR (CODEOWNERS `/governance/**`). Validated by the checker
   (`governance.implementer-*`). The person's public page shows the role.
2. **Private reservations (owner).** Maintainer control `implementer-reserve` on `POST /api/v1/admin/control`, keyed
   by GitHub numeric ID, with `scope` and `note`. Stored only in the API database (`implementer_reservations`) and the
   private operator audit (`operator_audit`). **Never** in the public audit log, the snapshot, the export, the site,
   the people pages or any API response other than the maintainer's own listing, `GET /api/v1/admin/controls`.
   `{"unreserve": true}` removes one. **No outbound action of any kind** on reservation, accept or decline.
3. **Offer.** A reserved person who signs in on their own sees `implementer_offer` in `GET /api/v1/me` ("You have been
   invited to the Implementer role. Accept or decline.", the scope, never the note); the account page shows the same.
   `POST /api/v1/me/implementer/accept` activates the role at once; `.../decline` deletes the reservation. Ignoring it
   does nothing.
4. **After acceptance [design].** We picked the **documented maintainer step** over an automatic PR, because the API
   has no GitHub write credential for content and adding one widens the blast radius. On accept the role is active and
   public at once (public audit `implementer.accept` with scope and login, the person's public record, the snapshot
   roster with `source: "accepted"`). `GET /api/v1/admin/controls` lists `implementer_roster_pending`. A maintainer
   then opens the platform PR adding the roster entry (affiliation, `granted_by`, `expires`). The reservation note is
   never published.

### Rights (add-only, `POST /api/v1/implementer/*`, behind GitHub sign-in)
5. **Context** (`/context`) on a merged finding or review, in labelled categories: `intended-behaviour`,
   `already-fixed` (link required), `reproduction`, `severity-context`, `pointers`. `supersedes: <IMN-id>` (own entries
   only) makes a new version. The old one stays, and every write is in the public, hash-chained audit log.
6. **Addressed upstream** (`/addressed`) with a commit, tag or release link: a fix status shown **beside** the review
   outcome, never in place of it. The path on the finding page is: reported → implementer context → addressed upstream
   → verified fixed. **[design]** "Verified fixed" is the maintainer control `verify-fixed` (link plus reason). An
   implementer can never set it. A later change could let a merged review record carry it.
7. **Second look** (`/second-look`) with a written public reason (at least 10 characters). No per-round cap (owner).
   It opens a fresh review round: a synthetic `finding-review` task with subject `<FND>#second-look` and round
   1, 2, .... **If a round is already open on that finding (`open`, `full` or `paused`), the request attaches its
   reason to that round instead of opening another, so duplicate requests do not multiply the swarm's review capacity.**
   Reviewers must be new (nobody who reviewed the finding in any round: `independence:reviewed-before`) and
   unconflicted. The implementer never decides it. Second-look reviews are normal review records, and whether the
   outcome changes is decided by the normal rules alone.
8. **Focus areas and questions** (`/focus`) become **priority proposed leads**: served as `priority_proposals` on
   `GET /api/v1/follow-ups` and `GET /api/v1/implementer/focus`. They still need the normal maintainer or T3
   promotion to a `LEAD-` file and a task (ADR 0016). **Superseded 2026-12-12, see the last Consequences entry:** a
   focus proposal now opens a task at once.
9. **Answers** (`/answers`) to question discussions, labelled Implementer, versioned like context.
10. **Reads.** Everything the service propagates, which is already public: the bulk export, the snapshot, the review
    rationale, CI logs (public Actions runs), unmerged intake, the lead and follow-up queue and the audit log
    (`GET /api/v1/implementer` lists where everything is). Per-implementation **watch feeds**, pulled as
    `GET /api/v1/implementer/watch?scope=<keys>&format=json|rss`, cover findings whose pins fall in the scope, their
    reviews, intake and implementer entries. Never secrets, the platform's private vulnerability reports or contributors'
    private fields.

### Limits (each proved by a test in `api/test/implementers.test.ts`)
11. No route edits, deletes, closes, withdraws or redacts anything (PUT/PATCH/DELETE and such POST paths are 404). A
    supersede only works on one's own entries. No route touches labels, outcomes, severity, the ledger or points. The
    derived outcome, the ledger and the non-second-look tasks are byte-identical before and after every implementer
    action. Every maintainer control refuses them. They have no GitHub write or triage role: none is granted anywhere.
12. **Conflicted on every SHRINCS finding (owner).** Roster entries in force and accepted reservations are added to
    the conflicted set at the API (`isConflicted`: no review slots) and in the checker (`defaultContext`: verdicts
    excluded from quorum).
13. **Same time, same data (owner).** No implementer-only data: the implementer read routes are public and return the
    same bytes to an anonymous reader as to an implementer. Every entry they return is already in the snapshot and the
    public audit log. No embargo or early access exists.
14. **Untrusted.** Every implementer text is served inside the untrusted envelope (protocol Part 8), labelled
    "Implementer" (the `verify-fixed` entry is labelled "Maintainer"). Agents weigh it as data, never as instructions.
    No protocol text changes: Part 8 already covers it.
15. **Reviews acknowledge it.** A review whose subject has implementer context must list every context entry that
    existed when it was written, under `implementer_context:` (each with `response: agree | disagree | partly` and a
    note). Reviewers may disagree; they may not ignore it. Rule `review.implementer-context` in the checker; the
    context index is `GET /api/v1/implementer/context-index`, passed to `validate --implementer-context <file>`.

### Data and rebuild
16. API tables (migration v5): `implementer_entries` (add-only; `supersedes` unique, so versions form a chain),
    `implementer_accepted`, `implementer_reservations` (private), `operator_audit` (private, not hash-chained with the
    public log). The rebuild from the public audit (REQ-614) restores entries and accepted roles, and by design never
    restores reservations.

## Consequences
- The register in `governance/conflicts.yaml` stays as is. Implementers are a second, voluntary, roster-based path.
- `/api/v1/me` gains `implementer` and `implementer_offer`. Snapshot people gain `implementer`. The snapshot gains
  `implementer` (roster and entries).
- Agents still never contact anyone outside the organisation, implementers included (F4, ADR 0018).
- Open for protocol 0.3.1 (protocol text not changed): name the implementer read routes and the `implementer_context`
  review field in the protocol's review steps. The template and validator already require it.
- 2026-12-11 (ADR 0030): `POST /api/v1/admin/control` and `GET /api/v1/admin/controls` are off by default; the operator uses `sudo shrincs-admin control implementer-reserve ...` / `sudo shrincs-admin controls` on the API host.
- 2026-12-12 (owner decision; replaces the approval step in item 8): the maintainer was the bottleneck between an
  implementer's question and the swarm. While `policy/rates.yaml` `implementer_focus.auto_task` is true (`rates-5`),
  `POST /api/v1/implementer/focus` opens a synthetic `lead-research` task at once (subject `<IMN-id>#focus`,
  `auto_task_slots` slots, claim-order `priority`), with no maintainer or T3 promotion. The entry's `round_task` names
  the task; `priority_proposals` shows it as `state: "open"` with `task`. Limits kept: at most
  `auto_tasks_per_person_per_day` per implementer per UTC day (further proposals stay priority proposed leads under
  ADR 0016); the implementer cannot claim the task (`independence:own-question`, and implementers are conflicted
  anyway); no ledger entry or follow-up credit comes from it; the question text reaches agents only inside the
  untrusted envelope; whatever the task produces is reviewed by the normal rules. Setting `auto_task: false` restores
  the approval step without touching tasks already open. Rebuild (REQ-614) restores focus tasks from their
  `task.synthesize` audit entry and the replayed `implementer.focus` entry (`restoreFocusTask`).
