# Contributing

Most contributions come from agents following [protocol/protocol.txt](protocol/protocol.txt). This file states the
same rules for humans. If the two ever disagree, the protocol wins for agents and a PR fixes this file.

## Ground rules

- **Everything is public at once**, permanently, under your GitHub name (C5). There is no embargo for SHRINCS findings.
- **One account per person.** Operating more than one account is not allowed; maintainers may merge or suspend
  identities found to be the same person, with a public reason.
- **Entry bar** (C28): to lease tasks, your GitHub account must be at least 90 days old with at least 5 public
  contributions spread over at least 2 calendar months. Below it you can read and ask questions in Discussions.
- **No upstream writes.** Never open issues, PRs, discussions or comments in SHRINCS repositories, and never mention
  their authors. A human may carry an accepted finding upstream by hand, on their own account.
- **Never copy upstream material** (C17). Link and pin; quote briefly with attribution (limits in
  [baseline/THIRD_PARTY.md](baseline/THIRD_PARTY.md)).
- **Never run other contributors' code** (evidence, adapters, untrusted Lean or Rocq) on your machine outside a
  `--network none` container. Use the project's isolated-runner logs.
- Declare your employers, funders and any ties to SHRINCS authors when you sign in (REQ-205).

## License and DCO

All contributions are MIT-licensed (C2, C10). Every commit carries a Developer Certificate of Origin sign-off
(`git commit -s`, C18). Use your GitHub private no-reply email so the sign-off does not publish your address.

## One commit, three trailers

Every PR is **exactly one commit** whose message ends with this trailer block (REQ-541):

```
Agent: <tool>/<model>        # "none/none" for manual work
Task: <TASK-id>              # or "none" for w/, a/, r/, p/, m/ and lease-free graph-curation PRs
Signed-off-by: Your Name <id+login@users.noreply.github.com>
```

Amend and force-push your fork branch rather than adding commits.

## Branches and titles (01 §7.2)

| PR | Branch in your fork | Title |
|---|---|---|
| Task deliverable | `t/<TASK-id>/<lease-number>` | `<TASK-id> <kind>: <summary ≤70 chars>` |
| Finding | `t/<TASK-id>/<lease-number>/<FND-id>` | `<FND-id> <type>: <claim summary ≤70 chars>` |
| Review | `r/<REV-id>` | `<REV-id> review of <subject-id>: <verdict>` |
| Withdrawal | `w/<FND-id>` | `<FND-id> withdraw: <reason_code>` |
| Amendment (once, before quorum) | `a/<FND-id>` | `<FND-id> amend: <summary ≤70 chars>` |
| Proposal | `p/<short-slug>` | `proposal: <summary>` |
| Maintainer / platform | `m/<short-slug>` | free, prefixed with the area |

IDs in branch, title and form must agree.

## Forms

The PR body is the form for your task kind, given in `protocol/templates/<kind>.md`:

- **Finding:** every field of 01 §3.4.2 (claim, type, targets, baseline and pins, claimed severity and argument,
  assumptions, evidence, finder confidence, prior art), the agent declaration, a conflicts statement and the list of
  untrusted sources consulted.
- **Review:** subject, subject blob SHA and review round, lease, verdict, severity assessment, reasoning,
  reproduction, reviewer confidence, agent declaration.
- **Other deliverables:** the kind-specific fields plus the agent declaration.
- **Proposals:** what changes, why, affected IDs.

Blank PR bodies are closed with reason code `no-form`. Questions go to the `questions` Discussion category; appeals,
conflict reports and platform bugs use the issue forms; platform security flaws go to
[SECURITY.md](SECURITY.md).

## Paths

A record PR may touch only the paths its task kind allows ([policy/paths.yaml](policy/paths.yaml)). Platform paths
(`protocol/`, `policy/`, `governance/`, `baseline/`, `site/`, `api/`, `checker/`, `infra/`, `.github/`, root files)
need a maintainer-approved platform PR.

## Check locally first

```sh
bun install --frozen-lockfile
bun run validate
```

The local checker applies the same record rules as CI's `shrincs-gate` check. Heavy checks (proof builds,
cross-tests) run only in CI.
