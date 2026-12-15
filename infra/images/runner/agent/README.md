# images/runner/agent: job VM host agent

The host agent runs once on every job and checker VM. It fetches one job, runs it in a rootless Podman container,
uploads one result and powers the VM off. The interface is `../CONTRACT.md` (§3 job file, §4 user data, §5 AMI
layout, §6 sequence). The spec is 03 §2.3 B "Job VM design" and §3.3.

## Files and install paths (CONTRACT §5, installed by `../bake.sh`)

| File | Installed at | What |
|---|---|---|
| `shrincs-agent.py` | `/opt/shrincs/agent/shrincs-agent.py` (root, 0755) | host agent; Python 3 stdlib only (3.12-3.14), run as `python3 -I` |
| `shrincs-agent.service` | `/etc/systemd/system/shrincs-agent.service` (enabled) | root, after `network-online.target` and `nftables.service`, `Restart=no`, stdout to journal + serial console |
| `run-harness.sh` | `/opt/shrincs/harness/run-harness.sh` (root, 0755) | container entrypoint, mounted read-only at `/harness` |
| `nftables.conf` | `/etc/nftables.conf` (`nftables.service` enabled) | host firewall, see below |
| `test_agent.py` | not installed | unit tests with fakes; run by `infra/tests/runner-agent.test.ts` |

The bake also provides `/etc/shrincs/image-manifest.json` (the agent reads `harness.tag`, the full `localhost/shrincs-harness:<12 hex>` reference, and runs
`localhost/shrincs-harness:<tag>` with `--pull never`), the user `runner` (uid 1001, linger on, a `/etc/subuid` and
`/etc/subgid` range of at least 1000 ids), the `zstd` CLI, `e2fsprogs`, `podman` and
`/opt/shrincs/tests/check-isolation.sh`.

## What the agent does

1. IMDSv2 only (token `PUT`, then token on every `GET`): instance id, region, user data, credentials of
   `shrincs-runner-io` (refused if the instance carries any other role). The hop limit of 1 is set by the launch
   template; the agent cannot check it.
2. Validates the user data strictly: known keys only, `runner_role_id` present, and the container settings exactly
   `network: "none"`, `read_only_rootfs: true`, `cap_drop: "ALL"`, `no_new_privileges: true`, `swap: false`.
   Anything weaker: no S3 call, no container, power off. Bounds: `pids_limit` ≤ 4096, `result_max_mib` ≤ 100,
   `log_max_size` ≤ 64m, `tmpfs_size` ≤ 8g, `timeout_minutes` ≤ 180. A missing `mode` means `live`.
3. Polls `jobs/<runner_role_id>:<iid>/job.json` in the staging bucket every 5 s for 10 min (403 and 404 both mean
   "not yet": the role has no `s3:ListBucket`). No job: power off, no result.
4. Validates `job.json` (CONTRACT §3). Rejected: an `error` result (exit code −1), no container.
5. Downloads `input.tar.gz` to `/var/lib/shrincs/input/` (≤ 200 MiB) as opaque bytes. It is never unpacked, parsed
   or executed on the host; only the container sees it, read-only. The container gets the agent's validated
   re-serialisation of `job.json`, not the downloaded bytes.
6. Refuses to run without the `inet shrincs` nftables table loaded or with the harness image missing.
7. Work volume: sparse `work.img` of `work_volume_gib`, `mkfs.ext4 -N <work_inodes> -m 0 -E root_owner=<u>:<g>`
   where `<u>`/`<g>` is the host id rootless Podman maps container uid/gid 1000 to (subordinate start + 999 for
   `runner`), loop-mounted `nodev,nosuid,noatime` on `/var/lib/shrincs/work`.
8. `runuser -u runner -- env -i HOME=… XDG_RUNTIME_DIR=/run/user/1001 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1001/bus … podman run` with every CONTRACT §6.5 flag,
   `--log-driver k8s-file`, `--pull never`, the bind mounts `ro,nodev,nosuid` (input files also `noexec`, the work
   volume `rw,nodev,nosuid`). Memory and swap are `min(memory_gib, MemTotal − 1.5 GiB)`. `--cpus` is clamped to the
   CPUs the VM has.
9. Reads the container's combined stdout/stderr itself and keeps at most `log_max_size` bytes, draining the rest.
   On the wall-clock limit (`timeout_minutes` from the user data) it runs `podman kill --signal KILL` and the exit
   code is −1.
10. Builds `result.tar.zst`: ustar (`tarfile.USTAR_FORMAT`), regular files `manifest.json` and `log.txt` only,
    compressed by the `zstd` CLI. If the archive exceeds `result_max_mib`, the log is halved until it fits. One
    `PUT` to `results/<runner_role_id>:<iid>/result.tar.zst` with `If-None-Match: *`. A 412 counts as success only on
    a retry, when an earlier attempt of ours has landed.
11. Powers off (`systemctl poweroff`, falling back to `poweroff -f`) in a `finally`, whatever happened.

S3 requests use the agent's own SigV4 (header form, session token, `x-amz-content-sha256` of the payload) against
`https://<bucket>.s3.<region>.amazonaws.com/<key>`. The key is percent-encoded the S3 way (everything except
unreserved characters and `/`, so `:` is `%3A`), and the same string is sent on the wire and signed. The tests check
it against the AWS documented S3 `GET` example and against `infra/host/src/sigv4.ts`.

Console: one line per event, `SHRINCS-AGENT {json}`, with `event` one of `start, job, container-exit, upload,
second-put, selftest, hang, error, shutdown`. Lines carry only agent-generated values (validated ids, numbers, fixed
reason tokens). Job output goes only into `log.txt`.

### Quarantine selftests (CONTRACT §6.8)

These run only when the user data says `mode: "quarantine"` **and** `job.json` has a non-null `test`. In `live` mode
`test` is ignored and the `job` event says `test_ignored: true`.

- Host report: `== host report ==` section in the separate result member `host.txt` (never in `log.txt`, where
  container output could spoof it) with root fs bytes and inodes free before and after, the container exit, and the
  limits Podman applied (`podman container inspect` HostConfig).
- `host-isolation`: runs `/opt/shrincs/tests/check-isolation.sh --where host` as root (5 min cap) and appends its
  output to `host.txt` under `== host isolation ==`.
- `second-put`: repeats the `PUT` after success and emits `second-put {status, ok: status == 412}`.
- `hang-host`: stops after reading `job.json`. No container, no upload, no power-off.
- `hold_seconds`: waits that long before power-off, clamped to 300 s (`HOLD_MAX_S`) so the VM stays inside its reaper deadline.

## run-harness.sh (CONTRACT §6.6)

Runs inside the container. It parses `/input/job.json` with `python3 -I` and checks the evidence dirs again. It
unpacks `/input/input.tar.gz` into `/work/src` with `--strip-components=1 --no-same-owner --no-same-permissions`.
Then, for each evidence dir, it runs `sh run.sh` with that dir as the cwd and prints a
`===== shrincs-harness: begin/end <dir> … =====` section. A dir or `run.sh` whose realpath escapes `/work/src` is
refused and counts as a failure. Exit codes: 0 all passed, 1 any failed, 3 unpack failed, 4 bad job file, 5 nothing ran (a non-empty list where
no dir had a `run.sh`; the job ends `error`).
`SHRINCS_HARNESS_INPUT` and `SHRINCS_HARNESS_WORK` override `/input` and `/work` for the local tests only. The
agent passes no environment to the container.

## nftables.conf

- Output policy drop. Everything from uid 1001 (`runner`) is dropped, loopback included.
- Then loopback, established/related, and DNS (udp/tcp 53) to the VPC resolver `10.43.0.2` only, at 20/s with a
  burst of 40. Over-limit packets are dropped and counted in `dns_over_limit`.
- Root only: TCP 80 to IMDS and TCP 443 anywhere. The SG and the S3 prefix list are the real limit.
- Two link-local and VPC exceptions: Amazon Time Sync (`169.254.169.123:123`) and unicast DHCP renewal.
- Input: policy drop except loopback and established. Forward: drop.

## Tests

`bunx vitest run infra/tests/runner-agent.test.ts` runs `python3 -I -m unittest` on `test_agent.py`, `bash -n`, local
`run-harness.sh` runs, the result round trip through `result-collector/result.ts`, and the SigV4 cross-check.
