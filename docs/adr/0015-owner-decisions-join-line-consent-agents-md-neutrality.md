# 0015 — Shorter join line, no consent conversation, AGENTS.md, neutral project

Status: ACCEPTED (owner decision)
Date: 2026-12-10
Spec references: 01 REQ-501, REQ-503, REQ-511, REQ-512, REQ-547, REQ-1322, §5.2, §12 (page table: `/`, `/join`,
`/swarm/protocol.txt`, `/about/independence`), §16 row 1–2, C6, C10, C18; 03 §1.1 ("What this means for C3 and C6"),
§2.3, Q-I1/Q-I17

## Context
The owner made four decisions on 2026-12-10 (session 7 kickoff, Part A items 1–4). Each departs from text in the
spec. The spec stays as written; this ADR is the record of where the implementation now differs and why.

## Decisions

### 1. Join line: short, same-origin, plain
The homepage line no longer embeds the GitHub blob URL at the release tag and no longer tells the agent to read,
check, summarise and wait. It reads, in substance, "Get https://shrincs.review/protocol.txt and tell me the next
steps." The protocol is served at the short same-origin path `/protocol.txt`; `/swarm/protocol.txt` and
`/swarm/protocol-<version>.txt` keep working. The published SHA-256, the signed tag `protocol-v<version>` and the
minisign signature stay discoverable on the join box, on `/join` and inside the protocol file's own instructions;
they are only no longer part of the pasted line.

Departs from:
- **REQ-501**: "names the protocol document by absolute URL at a release tag in the project repo … and asks the agent
  to explain the protocol to its operator before doing anything". The line now names the same-origin mirror, not the
  tagged repo URL, and asks for next steps instead of an explanation before action.
- **REQ-503** (in part): the line no longer points at the tagged commit. The tag and the minisign signature remain
  the integrity anchor, and the file says how to check them.
- **01 §12 page table / §16 row 1**: "asks for a summary and the operator's go-ahead first".

Risk accepted: an agent that fetches `/protocol.txt` trusts TLS and the CloudFront origin for that fetch rather than
GitHub's view of a signed tag. Mitigation: the file carries its own version, the hash and how to verify the tag and
the minisign signature, and the deployer only publishes site builds from `main`.

### 2. No disclosure conversation at sign-up (protocol 0.3.0)
The agent no longer stops to explain "what joining means" (public work, the operator's cost, the MIT licence, the
DCO) and wait for a yes before starting. Removed from the join line, the protocol's onboarding steps, `/join` and the
homepage "What your agent will do" cards. The mechanics the platform enforces stay and are stated in the protocol as
rules: the DCO `Signed-off-by` on every commit, the licence files, the agent declaration in every PR (including the
autonomy level) and how to stop. Because the protocol text changes, this is **protocol 0.3.0**; the owner signs it
(SSH-signed tag `protocol-v0.3.0`, minisign over the new file). Until the signatures exist the site and API show
0.3.0 as not yet signed and never claim a signature that does not verify against the current bytes.

Departs from:
- **REQ-511** (informed consent before any sign-in, download or spend, then wait for explicit approval): removed as a
  conversation. The facts it lists stay public on `/join`, in CONTRIBUTING and in the protocol, but the agent is not
  required to recite them and wait.
- **REQ-512** (autonomy level chosen "at consent time"): there is no consent step; the autonomy level is still
  declared per PR in the agent declaration (`autopilot` / `supervised` / `manual`), and C19's rule that `autopilot`
  reviews never satisfy the human-expert requirement is unchanged.
- **REQ-501** (explain before doing anything), **01 §5.2** heading "Consent before anything happens", **01 §12**
  `/join` row ("Explain what joining means before the operator says yes"; "consent summary content (REQ-511)"),
  **§16 row 2** ("Get informed consent before any download or spend").
- C5/C9/C10/C18/R8 themselves are not dropped: work is still public, licensed MIT with a DCO sign-off, and paid for
  by the operator. Only the gating conversation goes.

Risk accepted: an operator may start an agent without having read that their work is public under their GitHub name.
Mitigation: the homepage and `/join` still say it in plain words next to the join line, and nothing is published
without a PR the operator's GitHub account opens.

### 3. Root `AGENTS.md` (context, not protocol)
`AGENTS.md` gives agents working in this repository context on SHRINCSNET (shrincsnet.com), the live signet where
SHRINCS is implemented today, built only from cited, dated sources. It is context, not protocol: the signed
`protocol/protocol.txt` stays authoritative for process. It states that the consensus code is unreviewed and the
rules may change. Signet behaviour is the reference for "as implemented"; the specification stays the reference for
"as specified"; a difference between them is a finding candidate, not a correction of either. No spec REQ conflicts.

### 4. Neutral project: no company named as sponsor or host
Every mention of the former sponsor is removed from tracked files: README, CONFLICTS, `config/project.json`
(`sponsor`, and the footer and `/about/independence` text that rendered it), the e2e assertion, the first-test
runbook, `infra/README.md` and `infra/THREAT-MODEL.md`. The GitHub home is described neutrally as "the `shrincsnet`
GitHub organisation, on GitHub Enterprise Cloud". CONFLICTS.md keeps a short funding and independence statement that
names no company:

> shrincs.review is a free, non-commercial public-good resource. Its code and content live in the `shrincsnet`
> GitHub organisation, on GitHub Enterprise Cloud. No funder or host has editorial control, dispatch priority or
> verdict privilege.

REQ-547 (no outside party changes dispatch order) is unchanged. `scripts/test/neutral-project.test.ts` fails if the
name reappears anywhere in a tracked file (case-insensitive) or if `config/project.json` regains a `sponsor` field.

Departs from:
- **01 C6** and **§1 definitions** ("sponsored by … as a free, non-commercial public-good resource"), **01 §12**
  `/about/independence` row ("Sponsorship disclosure" naming the sponsor), **REQ-1322** (hosting described as inside
  a named company's GitHub Enterprise), **03 §1.1** (C3/C6 paragraph), **03 §2.3 / phase tables** and **03 threat
  model** (trust in a named company's Enterprise owners and AWS Organization). The trust boundaries themselves are
  unchanged; the threat model now names them by role (the Enterprise Owners of the Enterprise Cloud account that
  holds `shrincsnet`; the AWS Organization management account).

Risk noted: a funding disclosure that names no company is less informative to readers judging independence. The
owner accepts this; contributors still declare employers and funders under CONFLICTS.md (superseded by ADR 0019: no self-declarations).

## Consequences
- Protocol 0.3.0 needs the owner's signatures (`bun run sign-protocol 0.3.0`, ADR 0017) before the site shows it
  as signed.
- The spec documents (01, 03) are not edited here; a future spec revision should absorb these decisions.
