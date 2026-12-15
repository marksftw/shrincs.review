# 0028 — Custodial protocol signing keys (rotation 2026-12-11)

Status: ACCEPTED (owner decision 2026-12-11). Supersedes the "owner's own machine / offline" parts of ADR 0017.
Date: 2026-12-11

## Context
ADR 0017 had the owner sign each protocol release on their own machine with an offline minisign key and an SSH
tag-signing key. The owner finds offline signing too cumbersome. The operator generated new keys on 2026-12-11 and
stored the secret halves as SecureString parameters in this AWS account (us-east-1, KMS-encrypted):
`/shrincs/protocol-signing/minisign-secret` and `/shrincs/protocol-signing/tag-ssh-secret`. CloudTrail logs every read.

## Decision
- **Keys.** minisign `EB9481D5488883E6` (`RWTmg4hI1YGU61INNVeTddrJw4xkY7NXezQqohluZhCKppkdgSXlOmbX`) is the current key
  (`protocol/shrincs-protocol.pub`, `config/project.json`). The SSH tag-signing key is in `protocol/allowed_signers`.
  The owner's offline key `C1DA24EE77117EA2` is **retired**: kept as
  `protocol/retired/shrincs-protocol-C1DA24EE77117EA2.pub`, valid 2026-12-10 to 2026-12-11, so 0.2.0's signature keeps
  verifying. `protocol/signing-keys.json` lists every key with its window. (Key IDs checked: the key ID embedded in
  each public key matches the stated one.)
- **Verification rule [design choice].** A version's signature counts only under the keyring key it names, and only
  if the version's `Date:` header lies inside that key's window (inclusive). Unknown keys never verify. The checker
  (`minisignVerifyKeyring`), the API (`/api/v1/protocol/*`, `/api/v1/status`: `minisign_key_id`) and the site (`/join`,
  `/status`) all apply it and report which key signed. `MINISIGN_PUBKEY` on the API host, if set to a key not in the
  file, joins as current with an open window.
- **Who signs, when.** The operator signs only when the owner explicitly says "sign <version>", with
  `scripts/maintainer/sign-protocol-custodial.sh <version>` (fetch both secrets into a tmpfs, run
  `bun run sign-protocol <version> --key <tmpfs path>` with git set to the SSH key and the repo allowed-signers file,
  shred). It has `--dry-run` (fetches nothing), refuses under CI, refuses a non-tmpfs directory and never prints key
  material.
- **Text/key guard [design choice].** The script refuses a version whose text names a different minisign key ID.
  `protocol/protocol.txt` 0.3.0 (hash `534b4710…115f`, unchanged) says "The owner signs this file with the minisign key
  with key ID C1DA24EE77117EA2". A custodial signature on it would contradict the text it signs. The owner chooses:
  (a) sign 0.3.0 one last time with the retired offline key (its window covers 2026-12-11), or (b) release 0.3.1 whose
  header names `EB9481D5488883E6` and the custodial signer, then sign that, or (c) override with
  `--accept-text-key-mismatch`. Session 12 changed no protocol text.
- **Owner decision (2026-12-11, session 12b): amend 0.3.0, no 0.3.1.** 0.3.0 was still unsigned and untagged, so,
  as with the earlier in-place amendments (ADR 0023, ADR 0024), the owner chose to amend it rather than release
  0.3.1. The verification steps 2 and 3 now say the project's infrastructure signs the tag and the file on the owner's
  instruction, with the custodial key ID `EB9481D5488883E6`. Nothing else in the text changed. New 0.3.0 hash
  `b70f974096f0918b03210591779a639728c2e0ba5e664234a2771b2f67875d5c` (replaces `f05c066b…7ad3`, which itself
  replaced `534b4710…115f` with PR #243's subagents change). Options (a)-(c) above are moot: the guard now passes for
  0.3.0 without `--accept-text-key-mismatch`.

## Trade-off (stated plainly)
A signature now attests that **the project's own infrastructure signed with the owner's approval**, not that the owner
signed on an offline machine. Anyone who can read those two SSM parameters (AWS account compromise, an over-broad IAM
policy, a leaked operator session) can produce valid protocol signatures and tags; the protocol's integrity then rests
on AWS IAM, KMS key policy and CloudTrail review, not on an air gap. The owner's approval is a process control (the
"sign <version>" instruction), not a cryptographic one. Mitigations: CloudTrail on every read (alert on reads not
matched by an owner instruction), the SHA-256 in `SHA256SUMS`/`README.md` reviewed in the release PR, and the
`.minisig` PR that a human merges.

## Consequences
- 0.2.0 verifies under the retired key; nothing dated after 2026-12-11 verifies under it.
- Operator: set `MINISIGN_PUBKEY` on the API host to the new key (or unset, the config default is the same), release
  the API so `/status` reports `minisign_key_id`, and rebuild the site.
- Not covered here: an IAM policy limiting `ssm:GetParameter` on these names to the operator role, and a CloudTrail
  alert on those reads. Both are worth an infra follow-up.
