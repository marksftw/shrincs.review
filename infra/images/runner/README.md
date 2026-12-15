# images/runner: the runner AMI bake

Builds the AMI that every job VM boots (03 §2.3 B "Image & SquashFS toolchains" and "Image supply chain", §3.1;
layout in [`CONTRACT.md`](CONTRACT.md) §5). Threat T-29: the AMI is the trusted base of every job, so the bake is a
trusted pipeline with reviewed inputs and a hash manifest that goes into the infra PR.

| File | Runs where | What |
|---|---|---|
| `bake.sh` | deploy box, operator credentials | preflight, bundle, temporary SG + VM, wait, read the console, `create-image`, manifest record |
| `provision.sh` | bake VM, root, from user data | apt (signed), podman, harness image, runner user, cgroup v2 check, agent install, cleanup, manifest |
| `pins.json` | both | base AMI, apt keyring and package versions, harness rootfs; TOFU pattern of ADR 5011 |
| `agent/` | (host-agent work) | `shrincs-agent.py`, `run-harness.sh`, `shrincs-agent.service`, `nftables.conf`, bundled as is |
| `manifests/<ami-name>.json` | written by `bake.sh` | one record per AMI: bake facts + the image manifest; commit it with the `runner_ami_id` change |

## What the bake does

1. **Preflight** (`bake.sh`): region `us-east-1` only (refuses another `AWS_REGION`), prints the caller ARN and
   account (`--account` makes it a check), refuses uncommitted bundle inputs (`--allow-dirty` for throw-away
   bakes; recorded as `source_dirty`).
2. **Subnet**: `--subnet`, else `tofu output bake_subnet_id`, else the single subnet tagged `shrincs:role=bake`.
   The subnet must carry `shrincs:role=bake` and sit in the main VPC (`shrincs:role=network`); anything in the
   runner VPC (`shrincs-runners`, `10.43.0.0/16`) is refused.
3. **Base AMI**: owner `099720109477`, name `ubuntu/images/hvm-ssd-gp3/ubuntu-resolute-26.04-amd64-server-*`,
   `x86_64`, `available`; the newest, or `pins.json base_ami.ami_id` when set, or `--base-ami` (must equal the pin
   when one is set). Owner, name and architecture are checked on the returned image, also for `--base-ami`.
4. **Bundle**: `provision.sh`, `pins.json`, the four `agent/` files, `infra/tests/isolation/check-isolation.sh`,
   `FILES.sha256` and `bake-info.json` (bake id, source SHA, base AMI; no operator identity), as a deterministic
   `tar.gz`. Uploaded with `put-object` to
   `s3://<artifacts bucket>/bake/<bake-id>/bundle.tar.gz` (`--bucket` to override; `bake/` is not served by
   CloudFront and not readable by runners); the bucket is versioned, so cleanup deletes that object version
   (`--version-id`), not just adds a delete marker. The VM gets a 1 h presigned GET URL and the sha256 in user data.
5. **Temporary security group** `shrincs-bake-<bake-id>`: no inbound rule, default egress revoked, egress
   tcp 443 and 80 to anywhere, tcp/udp 53 to the VPC resolver only.
6. **Bake VM**: `t3.medium`, bake subnet, public IP, the temporary SG only, **no instance profile, no key pair**,
   IMDSv2 required with hop limit 1, encrypted gp3 root, instance-initiated shutdown = **stop**, tags
   `shrincs:role=bake`, `project=shrincs-review`, `shrincs:bake-id`; `--client-token shrincs-bake-<bake-id>`.
   The SG, the VM and the AMI are tagged `shrincs:bake-id` at creation, and the cleanup trap also finds them by that
   tag, so a call interrupted before its ID came back leaves nothing behind.
7. **On the VM** (`provision.sh`, each step prints `SHRINCS-BAKE-STEP <step>`): `preflight` (Ubuntu 26.04, x86_64,
   IMDS `ami-id` equals the expected base), `apt-config`, `apt-update`, `remove-unneeded`, `apt-install`,
   `runner-user`, `harness-rootfs`, `harness-import`, `cgroup-check`, `install-agent`, `purge-build-tools`, `harden`,
   `cleanup`, `disk-check`, `manifest`. Details below.
8. **Result**: `bake.sh` waits for `stopped` (default 60 min, `--timeout-minutes`), reads
   `get-console-output --latest`, fails on `SHRINCS-BAKE-FAILED`, decodes the manifest and checks it matches this bake
   (base AMI, bundle sha256, agent file hashes, cgroup check, root fs < 3 GiB, harness tag).
9. **AMI**: `create-image` named `shrincs-runner-<UTC date>-<short sha>`, tags `shrincs:role=runner-ami`,
   `shrincs:manifest-sha256`, `shrincs:base-ami`, `shrincs:source-sha`, `shrincs:harness-image`; waits for
   `available`; the root snapshot must be encrypted and its `FullSnapshotSizeInBytes` below 3 GiB.
10. **Always** (trap on EXIT/INT/TERM, runs once, cannot be interrupted): terminate the bake VM, delete the SG
    (retried while the ENI detaches), delete the bundle object, and deregister the AMI and delete its snapshots if
    any check after `create-image` failed.

### On the VM

- **apt**: the base AMI's deb822 sources and `/usr/share/keyrings/ubuntu-archive-keyring.gpg`. Every source must
  have `Signed-By:` that keyring; the bake fails on `[trusted=yes]`, `Allow-Insecure`, `AllowUnauthenticated` and
  similar anywhere under `/etc/apt`, and on any `W:`/`E:`/`Err:` line from `apt-get update`. Packages
  (`--no-install-recommends`): podman, crun, uidmap, dbus-user-session (the runner user's bus, needed for the
  systemd cgroup manager), nftables, zstd, e2fsprogs, python3; mmdebstrap is build-only and purged. Not installed:
  slirp4netns/passt (`--network none`), fuse-overlayfs (native rootless overlay; the graph driver is recorded). No
  `apt upgrade`: pick up updates by re-baking on a newer Canonical AMI. The sha256 of every downloaded `.deb` and
  every installed `name=version` are recorded.
- **Harness image**: `mmdebstrap --variant=minbase --include=bash,coreutils,tar,gzip,python3-minimal`, component
  `main`, suites `<codename>`, `-updates`, `-security` from the same mirrors and keyring, imported into the `runner`
  user's rootless storage as `localhost/shrincs-harness:<first 12 hex of the rootfs tar sha256>`. Package list and
  `.deb` hashes recorded.
- **runner user**: uid 1001, `/etc/subuid` and `/etc/subgid` `runner:100000:65536`, linger on, shell nologin.
  `/etc/systemd/system/user@.service.d/delegate.conf` = `Delegate=cpu cpuset io memory pids`.
- **cgroup v2 check** (fails the bake): `/sys/fs/cgroup` is `cgroup2fs`; the runner user manager's `cgroup.controllers` (`user-1001.slice`)
  holds all five controllers; a rootless `podman run --rm --network none --read-only --cap-drop ALL
  --security-opt no-new-privileges --user 1000:1000 --memory 64m --pids-limit 64 --cpus 0.5` of the harness image reads
  back `memory.max = 67108864`, `pids.max = 64`, `cpu.max = 50000 100000`.
- **Agent**: files installed at the CONTRACT §5 paths; Python syntax, `bash -n`, `nft -c -f /etc/nftables.conf`
  checked; `nftables.service` and `shrincs-agent.service` are **enabled, not started**. A drop-in
  `shrincs-agent.service.d/10-not-during-bake.conf` adds `ConditionPathExists=!/etc/shrincs/baking`; the flag
  exists for the whole bake and is removed just before power-off, and the bake fails if the agent is active.
- **Hardening**: openssh-server, snapd (with the amazon-ssm-agent snap) and unattended-upgrades are purged; ssh and
  apt timers masked. Decision: runners have no SSM path (no endpoints, no IGW) and no inbound rule, so neither
  sshd nor SSM can ever be used there; removing them shrinks the image and the attack surface. cloud-init stays
  (it renders the network config on the job VM) with `users: []` and no ssh key generation; the `ubuntu` user is
  deleted. The bake fails on any TCP listener outside loopback (`ss -Htln`; systemd-resolved on 127.0.0.53/54 ok).
- **Cleanup**: apt caches and lists, logs, journal, cloud-init state (`cloud-init clean --logs --machine-id`), ssh
  host keys, `/root/bake`, `/tmp`, `/var/tmp`; then `fstrim`. Root fs used must be below 3 GiB.
- **Manifest**: `/etc/shrincs/image-manifest.json`, schema `shrincs-runner-image-manifest-1`. Keys: `base_ami`,
  `os` (kernel), `bundle.sha256`, `apt` (sources, keyring, version pins), `packages`, `debs`, `harness` (`tag`,
  `rootfs_sha256`, `image_id`, `graph_driver`, `packages`, `debs`), `agent_files` (installed path + sha256),
  `cgroup`, `services`, `listeners`, `rootfs.used_bytes`, `pins` (`status` per item: `verified`, `apt-signed`,
  `tofu-recorded`, `out-of-scope (phase 7)`). The host agent takes the harness tag from `.harness.tag`.

## Trust model

| Input | Status | How |
|---|---|---|
| Base AMI | `tofu-recorded` until pinned, then `verified` | Canonical owner id `099720109477` + name pattern + arch always enforced; the AMI id is pinned in `pins.json` after the first reviewed bake. Canonical publishes no AMI digest. |
| Archive keyring | `tofu-recorded` until pinned | shipped in the base AMI; its sha256 is recorded and can be pinned (`apt.keyring_sha256`) |
| Host packages, harness rootfs packages | `apt-signed` | signed `InRelease` → `Packages` → `.deb` sha256, all by apt; exact versions optional in `pins.json` |
| Harness rootfs tar | `apt-signed`, sha256 recorded | not reproducible across days (the archive moves), so never enforced; review the package list |
| Bundle and agent files | `verified` | sha256 computed on the deploy box from a clean checkout, checked on the VM and again in the returned manifest |
| Lean, Rocq, crosstest SquashFS toolchains | `out-of-scope (phase 7)` | not in the AMI (03 §2.3 B); they will ship as `toolchains/*.sqsh` in the staging bucket |

The bake VM holds no credentials (no instance profile; the presigned URL grants GET on one object for one hour,
and the object is deleted by the trap). It never reaches the runner VPC and the admin box never builds the image.

## Operator commands

```sh
cd /path/to/shrincs.review && git status            # clean checkout of the reviewed commit
infra/images/runner/bake.sh --dry-run               # prints every aws call; nothing is created
infra/images/runner/bake.sh --account <account id>  # the bake (about 10-20 min)
# optional: --subnet subnet-... --base-ami ami-... --bucket <name> --instance-type t3.large --timeout-minutes 90
```

Expected output (stderr, abridged):

```
bake: region us-east-1
bake: caller arn:aws:iam::<account>:user/<you> (account <account>)
bake: subnet subnet-0... (tag shrincs:role=bake)
bake: VPC vpc-0... (10.42.0.0/16), resolver 10.42.0.2
bake: base AMI ami-0... (ubuntu/images/hvm-ssd-gp3/ubuntu-resolute-26.04-amd64-server-2026..., owner 099720109477, tofu-recorded)
bake: bake id 20261211t101500z-abc1234; bundle sha256 <64 hex> (... bytes)
bake: security group sg-0...
bake: bake VM i-0... (t3.medium) launched
bake: waiting for the bake VM to power off (up to 60 min)
bake: bake VM stopped
  console: SHRINCS-BAKE-STEP bootstrap ... SHRINCS-BAKE-STEP manifest
bake: bake OK; manifest sha256 <64 hex>
bake: AMI ami-0... (shrincs-runner-20261211t101500z-abc1234) pending
bake: snapshot snap-0... data size: ... (verified)
bake: wrote infra/images/runner/manifests/shrincs-runner-20261211t101500z-abc1234.json
bake: TOFU values recorded by this bake (promote into pins.json in the infra PR, see README.md):
  base_ami: ami-0...
  apt_keyring: <64 hex>
bake: cleanup: terminating bake VM i-0...
bake: cleanup: deleted security group sg-0...
bake: cleanup: deleted s3://.../bake/<bake-id>/bundle.tar.gz (version <version-id>)
bake: cleanup: done
```

and on stdout the line to put in `envs/prod` tfvars: `runner_ami_id = "ami-0..."`.

## Failure handling

- `SHRINCS-BAKE-FAILED <step>`: bake.sh prints the step and the last 40 log lines from the console
  (`log: ...`), exits 1, makes no AMI and cleans up. Fix the cause, commit, re-run. `bootstrap-*` steps are the
  user data (download, sha256, unpack); `provision-exit-<rc>` means provision.sh died without reporting a step.
- No marker, or a VM that never stops: bake.sh fails after `--timeout-minutes` (or after 20 console reads) and
  terminates the VM; the console lines it saw are printed. The full log lived in `/run` on the VM and is gone.
- A manifest mismatch or a snapshot at or above 3 GiB after `create-image`: the AMI is deregistered and its
  snapshots deleted.
- Cleanup prints `WARNING ... by hand` if an AWS call fails; look for resources tagged `shrincs:bake-id=<bake-id>`
  (VMs, SGs `shrincs-bake-*`, AMIs) and object versions under `s3://<bucket>/bake/`
  (`aws s3api list-object-versions --prefix bake/`).
- A presigned URL made with short-lived STS credentials expires with them; use a session of at least 1 h.

## Promoting TOFU values into pins.json (infra PR)

1. Review `manifests/<ami-name>.json` in the PR: base AMI name and creation, `packages`, `harness.packages`,
   `agent_files` against the commit, `cgroup`, `services`, `listeners`, `rootfs.used_bytes`.
2. Copy each `tofu-recorded` value printed by the bake (also under `image_manifest.pins`) into `pins.json`:
   `base_ami.ami_id` (and `ami_name`) and `apt.keyring_sha256`. Optionally pin package versions in
   `apt.packages` from `image_manifest.packages`.
3. Set `runner_ami_id` in the tfvars to the printed id and commit the manifest record in the same PR.
4. Later bakes with the pins set report `verified`; a mismatch refuses the bake (base AMI) or fails it
   (keyring, package versions). Moving to a newer base AMI is a PR that changes `base_ami.ami_id`.

Phase 7 (out of scope here): Lean 4 v4.36.0 + Mathlib from source, Rocq 9.2 + SSProve from the pinned Nix flake
(without CompCert/VST) and the crosstest images ship as zstd SquashFS under `toolchains/` in the staging bucket,
built by their own pipelines with their own pins (03 §2.3 B, §4.2).
