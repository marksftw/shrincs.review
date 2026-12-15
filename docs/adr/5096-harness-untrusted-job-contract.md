# 5096 — The `harness-untrusted` job contract

Status: PROPOSED
Date: 2026-12-10
Spec references: 01 §5.9, REQ-573, REQ-583, REQ-585; 03 §2.3 B ("Inputs & tar-bomb isolation", "Outputs",
"Container limits"). Contract: `infra/images/runner/CONTRACT.md` §3, §6.

## Context
The spec says executable evidence lives as small text files in `findings/FND-*/evidence/` and runs only on
`harness-untrusted` runners, but not what the runner executes. The VM also had no way to learn which finding a job
is for: the launch template is per job type, and the dispatcher only staged `input.tar.gz`.

## Decision
- The dispatcher writes `jobs/<instance-id>/job.json` after the input. It lists the touched evidence directories
  (`findings/FND-<n>/evidence`, at most 50). It is the VM's ready marker.
- Inside the container, `run-harness.sh` unpacks the PR tarball into `/work/src` and runs `sh run.sh` in each listed
  directory that contains one. No `run.sh`: the directory is reported as skipped. Exit 0 only if every `run.sh`
  exits 0. The job is informational, never a required check (01 §5.9).
- Image: Ubuntu minbase with `bash`, `coreutils`, `tar`, `gzip`, `python3-minimal`. Authors who need more must say
  so in the finding; adding packages is an infra PR.

## Consequences
- A protocol/contributor-facing note is needed (`protocol/` text for "Executable evidence": the `run.sh` entry
  point). Not changed in this session: it is a protocol change for the owner.
- Evidence that needs network access cannot run (by design).
