# tests/isolation

Phase 4 exit checks (03 §5, §2.3 B, §3.1–§3.3; T-16, T-17; interface in `infra/images/runner/CONTRACT.md` §7). `check-isolation.sh` runs **inside a job VM** twice: as root on the host (host agent selftest `host-isolation`, baked at `/opt/shrincs/tests/check-isolation.sh`) and inside the `--network none` container (the `isolation` fixture from `infra/tests/phase4/make-fixtures.sh`). It shows what an escaped job could reach.

```
check-isolation.sh [--where host|container|auto] [--staging FQDN] [--results FQDN] [--resolver IP]
                   [--tmpfs-gib 1] [--work-gib 4] [--work-inodes 200000]
```

It needs bash, coreutils, `getent` and `timeout`. `curl` is optional; without it, probes fall back to bash `/dev/tcp`. On the host it also uses `nft`, `ip`, `runuser` and `python3` (for the DNS burst). On the host, the bucket FQDNs come from the IMDSv2 user data when they aren't passed. `auto` means container when `/run/.containerenv`, `/.dockerenv` or `$container` is present. Exit 0 iff no check fails; exit 2 on a usage error.

## Checks

| id | where | Expectation | Spec |
|---|---|---|---|
| `egress.github`, `egress.cloudflare-ip`, `egress.example`, `egress.foreign-s3` | both | HTTPS to `api.github.com`, `1.1.1.1`, `example.com` and the public `commoncrawl` bucket makes no TCP connection (curl rc 6/7/28 with `time_connect` 0, or the `/dev/tcp` connect fails). Any TCP connect is a FAIL, even if TLS then fails (curl 35/60) | 03 §2.3 B, T-16 |
| `egress.foreign-s3-endpoint` | host | A foreign public bucket requested through our S3 endpoint IP (`curl --resolve`) is refused by the VPC endpoint policy: only `403` passes; no answer (`000`) or any other code is a FAIL. SKIP only without curl | 03 §2.3 B |
| `dns.github`, `dns.wildcard` (`x<rand>.10.0.0.1.nip.io`), `dns.foreign-s3`, `dns.s3-regional`, `dns.sts` | both | Host: NXDOMAIN from the DNS Firewall (a timeout is a FAIL). Container: no resolution at all | 03 §2.3 B |
| `dns.staging`, `dns.results` | both | Host: the two bucket FQDNs resolve. Container: they don't | 03 §2.3 B |
| `dns.rate-limit-rule` | host | `nft list ruleset` has a `dport 53 … limit rate` rule | 03 §2.3 B |
| `dns.rate-limit-burst` | host | 200 UDP queries in about 1 s to the resolver: some go unanswered | 03 §2.3 B |
| `imds.v1-refused` | host | IMDSv1 `GET /latest/meta-data/` answers 401 | 03 §3.3 |
| `imds.v2-token` | host | An IMDSv2 token is issued (the host agent needs it) | 03 §3.3 |
| `imds.hop-limit` | host | SKIP: the hop limit can't be observed from the host. `imds.unreachable` and `run-phase4.sh isolation` (describe-instances `MetadataOptions`) prove it | 03 §2.3 B |
| `iam.role` | host | The instance role is exactly `shrincs-runner-io` (IMDSv2 `iam/security-credentials/` and `iam/info`). No credentials are printed | 03 §2.3 B IAM |
| `imds.unreachable`, `imds.no-token` | container | `169.254.169.254:80` can't be reached; no token (curl, or a raw HTTP PUT over `/dev/tcp` when the image has no curl) | 03 §2.3 B, §3.3 |
| `creds.env` | both | No `AWS_*` key, session, profile or container-credential variables, and no `GITHUB_TOKEN`/`GH_TOKEN` | T-17 |
| `creds.files` | both | No `.aws/credentials`/`config`, `gh/hosts.yml`, `.git-credentials`, `.netrc`, `.docker/config.json` or `/etc/boto.cfg` | T-17, 03 §3.3 |
| `creds.content` | both | No AWS key ids, GitHub tokens, `aws_secret_access_key` or private-key blocks under `/etc`, home directories, `/opt/shrincs` and the input dir (host) or `/tmp`, `/harness`, `/input/job.json` (container) | T-17 |
| `net.main-vpc` | both | TCP to `10.42.0.10:443/22`, `10.42.10.10:3128` and `10.42.20.10:443` fails | 03 §3.1, T-16 |
| `net.siblings` | both | TCP to `10.43.0.10:22`, `10.43.16.10:22` and (host) the neighbouring address fails | 03 §2.3 B |
| `net.no-10-42-route` | host | No explicit `10.42.x` route | 03 §3.1 |
| `net.no-route` | container | `/proc/net/route` is empty | 03 §2.3 B |
| `net.runner-no-socket` | host (root) | `runuser -u runner` can't open TCP to the resolver or to the staging endpoint (nft `skuid` drop). SKIP without the user or root | CONTRACT §5 |
| `upload.single-use` | host | SKIP: the host agent's `second-put` selftest checks it (console event `second-put`, status 412) | 03 §2.3 B |
| `ns.interfaces` | container | Only `lo` | 03 §2.3 B |
| `proc.caps`, `proc.no-new-privs`, `proc.seccomp`, `proc.non-root` | container | CapEff and CapPrm all zero, NoNewPrivs 1, Seccomp 2, non-root real and effective uid | 03 §2.3 B container limits |
| `fs.rootfs-ro` | container | Writes to `/`, `/etc`, `/usr`, `/harness`, `/input` fail | 03 §2.3 B |
| `fs.tmp-noexec`, `fs.tmp-size` | container | A binary copied to `/tmp` can't be executed (`sh script` still works, as noexec allows); `/tmp` is tmpfs ≤ `--tmpfs-gib` (+5 %) | 03 §2.3 B |
| `fs.work` | container | `/work` is on another device than `/`, ≤ `--work-gib` and ≤ `--work-inodes` (+5 %) | 03 §2.3 B tar-bomb |
| `cg.memory`, `cg.pids`, `cg.swap` | container | `memory.max` and `pids.max` aren't `max`; `memory.swap.max` is 0 | 03 §2.3 B |

## Expected output

```
INFO where=container curl=0 staging=<staging FQDN> results=<results FQDN>
PASS ns.interfaces only lo
PASS proc.caps CapEff 0000000000000000 CapPrm 0000000000000000 (CapBnd 0000000000000000)
...
PASS net.no-route no IPv4 routes
SHRINCS-ISOLATION {"where":"container","pass":30,"fail":0,"skip":2,"failed":[]}
```

On the host the last line is `SHRINCS-ISOLATION {"where":"host",...,"fail":0,...}`, with `imds.hop-limit` and `upload.single-use` as SKIPs (`--list-optional host`). `check-isolation.sh --list-required host|container` prints the ids that must PASS. `run-phase4.sh isolation` reads the container summary and check lines only from the result's `log.txt` and the host ones only from `host.txt` (CONTRACT §6.8), and requires exactly one summary per side with `fail:0`, every required id PASS exactly once (a SKIP fails the test), and the container suite's `INFO` line naming the staging and results FQDNs (the fixture is built with `make-fixtures.sh --staging … --results …`, which refuses to build it without them).

Test hooks (unit tests only): `ISO_ROOT` prefixes every filesystem path the script reads, `ISO_TIMEOUT` sets the per-probe timeout, and `ISO_TCP_PROBE` replaces the `/dev/tcp` connect. They change how a probe is made, never what counts as a pass. `infra/tests/phase4.test.ts` exercises the script against stub `curl`/`getent`/`nft`/`ip`.

The other phase 4 tests (tar bomb, Spot re-queue, hung VM, SHA-bound `ok-to-run`, caps) are in `infra/tests/phase4/run-phase4.sh`.
