# 5095 — Runner AMI bake and host agent

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 B ("Job VM design", "Image & SquashFS toolchains", "Image supply chain"), §3.1 (image bake
zone), §3.3, §4.1 (AMIs), §5 phase 4; C4, R5. Contract: `infra/images/runner/CONTRACT.md`.

## Context
`infra/images/runner/` was a placeholder (README + an all-`UNVERIFIED` manifest). Phase 4 needs a baked AMI that
carries rootless containers with cgroup v2 delegation verified at bake time, a host agent that applies the
user-data container limits and never unpacks tarballs on the host, and nftables DNS rate limiting. The bake must run
on a temporary VM in the bake subnet, never on the admin box and never in the runner VPC. Packer and Docker are not
on the admin box (03 §1.8); the AWS CLI, `jq` and `bun` are.

## Options considered
1. EC2 Image Builder: more managed resources, an instance profile with SSM on the build VM, and recipes that are
   harder to review in a PR.
2. Packer: not installed, and adding it is another supply-chain item on the admin box.
3. **A plain bake script (chosen)**: `bake.sh` runs on the deploy box with the operator's credentials and drives the
   AWS CLI; `provision.sh` runs as root on the bake VM from user data. 03 §4.1 allows "a plain bake script that runs
   on a temporary build VM".

## Decision
- **No credentials on the bake VM.** It has no instance profile. Its inputs come as one bundle (`provision.sh`, the
  agent files, the isolation suite, `pins.json`) fetched by a one-hour presigned GET URL and checked against the
  sha256 in the user data. Its output (the hash manifest) comes back over the serial console between markers. The
  temporary security group has no inbound rule. `bake.sh` traps EXIT/INT/TERM and terminates the VM, deletes the
  group and the bundle object whatever happens; no AMI is created when the console shows a failure.
- **Base:** the newest Canonical (`099720109477`) Ubuntu 26.04 amd64 gp3 image, or `--base-ami` that must still be
  Canonical-owned. The AMI ID is recorded (TOFU) in the manifest.
- **Runtime: rootless Podman** from the Ubuntu archive (apt verifies the signed `InRelease` with the keys in the base
  image), as user `runner` with linger, `Delegate=cpu cpuset io memory pids`. The bake fails unless a rootless
  container reads back the memory, pids and cpu limits it was given. Podman needs no daemon and no registry.
- **Harness image** built on the bake VM with `mmdebstrap --variant=minbase` from the same signed archive and
  imported into the runner's rootless storage. No container registry is used, so there is no image digest to trust;
  the rootfs tar sha256 and its package list are recorded (not reproducible across archive updates).
- **Host agent:** Python 3 stdlib only (already in the base image; no extra runtime to pin), with its own SigV4.
  It only downloads the raw input and mounts it read-only into the container; the unpack happens inside the
  `--network none` container on a bounded loop volume. Quarantine-only self tests are gated on the launch-template
  user data (`mode = quarantine`) **and** a `test` block in `job.json`.
- **nftables:** output policy drop; only root reaches IMDS and TCP 443 (the SG limits 443 to the S3 prefix list);
  DNS only to the VPC resolver with a rate limit; every packet from the `runner` user is dropped.
- **Pins:** `infra/images/runner/pins.json`. Each item is `verified` (sha256 pinned and checked), `apt-signed`
  (archive signature; exact version optional) or `tofu-recorded` (recorded at the first bake; promote into
  `pins.json` in the infra PR so later bakes enforce it). The bake writes
  `infra/images/runner/manifests/<ami-name>.json` for that PR.
- The base AMI's used root filesystem must be under 3 GiB; the bake fails otherwise.
- Phase 7 toolchains (Lean, Rocq, crosstest SquashFS) are out of scope; the only job type is `harness-untrusted`.

## Consequences
- Rebaking is one command. The manifest diff is the review artifact.
- Nothing in the AMI was built or booted in this session: package names, the 26.04 Podman version's flags,
  `mkfs.ext4 -E root_owner`, and console-output limits are UNVERIFIED until the first bake.
- SSM is not available on runners (no endpoint, no route); debugging is through the console and the result log.
