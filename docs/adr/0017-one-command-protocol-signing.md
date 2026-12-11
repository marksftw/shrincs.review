# 0017 — One-command protocol signing (`bun run sign-protocol`)

Status: ACCEPTED (owner decision 2026-12-10, option 1)
Date: 2026-12-10
Spec references: REQ-503, REQ-504, 03 §2.3 A, Q-I16, C29

## Context
Each protocol release carries two owner signatures: an SSH-signed git tag `protocol-v<version>` and a minisign
signature `protocol/versions/protocol-v<version>.txt.minisig` (and `protocol/protocol.txt.minisig` while that version
is current), checked with `protocol/shrincs-protocol.pub` (key ID `C1DA24EE77117EA2`, also `minisignPubkey` in
`config/project.json`). Until now the owner did this by hand: sign, tag, push, hand the `.minisig` to the operator,
who opened a PR. The steps were easy to get out of order (signing a working-tree file that differs from `main`,
pushing an unverified tag) and the hand-off added a round trip per release.

## Options considered
1. An owner-run script that does the whole sequence on the owner's machine, with checks and idempotent re-runs.
2. Keep the manual steps and add a checklist.
3. Sign in CI with keys in a secret store. Rejected: the signing keys would then live on shared infrastructure,
   which defeats an offline owner signature.

## Decision
Option 1. `bun run sign-protocol <version> [--key <path>] [--dry-run]` (`scripts/sign-protocol/`):

- refuses when `CI` or `GITHUB_ACTIONS` is set;
- needs `gpg.format=ssh`, `user.signingkey`, and `gpg.ssh.allowedSignersFile`, and the minisign secret key path from
  `--key` or `MINISIGN_SECRET_KEY_PATH` (checked for existence, never opened; minisign prompts for the password);
- `git fetch origin main`, then reads the version file, `protocol.txt`, `SHA256SUMS`, `README.md` and
  `config/project.json` from that commit with `git show`. `SHA256SUMS` is the authoritative hash; the root `README.md`
  must publish the same hash when the version is current, and `protocol.txt` must be byte-identical to the version
  file when its `Version:` line names the version. `config/project.json` records only the version, not a hash, and
  must agree with `protocol.txt`;
- `git tag -s` on that commit, `git verify-tag`; `minisign -S` over the version file extracted to a private directory
  (`<git-common-dir>/sign-protocol/<version>/`), `minisign -V -p` with the committed public key; then
  `git push origin refs/tags/protocol-v<version>` (the tag only);
- a detached worktree off `origin/main` adds the `.minisig` files in one commit (`git commit -s`, trailers
  `Agent: none/none` and `Task: none`, the manual-work convention in `CONTRIBUTING.md`), pushed as
  `m/protocol-sign-v<x-y-z>` (the maintainer row of the branch table; dots are not allowed in its slug), and
  `gh pr create`, or the printed command when `gh` is missing or unauthenticated;
- every step is skipped when its result exists and verifies; a tag that exists but does not verify, points off
  `main`, or differs from the remote one stops the run. `--dry-run` prints every mutating command and runs only
  read-only ones (it reads the current `origin/main` without fetching).

## Consequences
- The release procedure in `protocol/README.md` and `docs/runbooks/launch.md` is one command plus merging the PR.
- The tag is pushed before the signature PR merges; between the two, the tag exists and the `.minisig` is on the PR
  branch only. Both signatures were verified locally before the push.
- The script trusts the owner's local `git`, `minisign` and `gh`; tests stub all three
  (`scripts/test/sign-protocol.test.ts`). Pushing the tag needs the `maintainers` bypass of tag ruleset
  `T1-protected-tags-protocol`.

## Update (2026-12-11, owner decision, ADR 0028)
The owner found offline signing too cumbersome. The keys are now custodial (AWS SSM SecureString parameters
`/shrincs/protocol-signing/minisign-secret` and `/shrincs/protocol-signing/tag-ssh-secret`, us-east-1, KMS-encrypted,
every read in CloudTrail). The one command stays `bun run sign-protocol <v> --key <path>`; the operator wraps it with
`scripts/maintainer/sign-protocol-custodial.sh <v>` (fetch into a tmpfs, git set to the SSH key and
`protocol/allowed_signers`, run, shred), and only after the owner explicitly says "sign <v>". The "owner's own machine"
and "offline" parts of this decision are superseded; the CI refusal stays (in both scripts).

