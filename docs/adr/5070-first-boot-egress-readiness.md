# 5070 — First-boot egress readiness (API host and egress proxy)

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A, §2.3 C, §3.2 (web host, egress proxy rows); ADR 5001, 5002

## Context
First staging deploy: the API host's cloud-init went ahead while squid on the proxy still ran with Ubuntu's
default `squid.conf`, which answers `403 Forbidden` to every non-localhost client. Root causes:
- API host: the "proxy ready" wait was `curl -s -o /dev/null -x proxy http://ports.ubuntu.com/ubuntu-ports/ && exit 0`.
  Without `-f`, curl exits 0 on any HTTP answer, so squid's 403 counted as ready. It also checked only the apt host.
- Proxy: installing the `squid` package starts the service immediately (default config); the rendered config is a
  deferred `write_files` and only took effect at the runcmd `systemctl restart squid`, minutes later. In between
  the proxy accepted connections and denied everything.
- apt: `apt-get update` got 403 for noble-updates/-security/-backports, and cloud-init's `packages:` failure does not
  stop the boot, so `sqlite3`/`zstd` were silently missing.
- `install.sh` ran under `set -e`: `systemctl restart litestream.service shrincs-api.service` returned non-zero when
  the API's `ExecStartPre` (fetch-secrets, 8 attempts) gave up, so the script exited before starting the timers.
  The API itself recovered (Restart=always, StartLimitIntervalSec=0), the timers did not.

## Options considered
1. Longer sleep before apt. Rejected: still races, still treats 403 as ready.
2. Proxy side only (do not serve before the config is loaded). Necessary but not sufficient: a proxy with a wrong
   allow-list, or upstream trouble (squid 502/503), would still look ready.
3. Both sides: the proxy keeps port 3128 closed until squid runs the rendered config; the client requires a real
   allowed answer for every host the boot needs; apt and timers are made robust independently.

## Decision
Option 3.
- Proxy: a once-per-instance `/usr/sbin/policy-rc.d` (exit 101) written in bootcmd stops the package postinst from
  starting squid; runcmd removes it, checks the pinned squid version and `squid -k parse`, then enables and starts
  squid. A parse failure leaves squid stopped (clients see "refused" = not ready).
- API host: `boot/wait-egress.sh` (bootcmd, before apt; again in first boot), bounded 600 s overall, every target in
  the same round: apt mirror (noble-updates, noble-security InRelease) through the proxy must be 2xx/3xx;
  Secrets Manager and SSM must give CONNECT 200 and an origin answer 1xx-4xx (AWS answers 4xx to an unsigned GET);
  the artifacts bucket directly via the gateway endpoint must answer 1xx-4xx (anonymous S3 = 403 = reachable).
  Squid 403/407/5xx, refused and timeouts are not ready. One log line per failing target per round (stderr and
  `journalctl -t shrincs-boot`); on timeout it logs FATAL and exits 1, and the boot continues (the API retries).
- `boot/ensure-packages.sh` verifies each pinned `name=version` with `dpkg-query`, retries `apt-get update` +
  `install` (5 attempts), exit 1 with a FATAL line if still missing.
- runcmd is one script (`shrincs-first-boot`, re-runnable over SSM) that runs every step even after a failure and
  exits 1 with a FAILED summary, so `cloud-init status` reports an error instead of a silent partial boot.
- `install.sh`: Litestream and the snapshot/export timers are started before the API; a failed first API start is
  logged, not fatal (Restart=always + StartLimitIntervalSec=0 keep retrying); the healthz wait (now 300 s default)
  is the check. GitHub (`api.github.com`) is not a boot target: the boot does not need it.
- The rendered user data no longer fits 16 KiB, so the API host uses `user_data_base64 = base64gzip(...)`
  (cloud-init decompresses it) with a size precondition; `user_data_base64` joins `ignore_changes`.

## Consequences
- The egress proxy's user data changes, so `aws_instance.proxy` is replaced on the next apply
  (`user_data_replace_on_change`): a few minutes without egress for the private hosts.
- The API host ignores user-data changes; an existing host keeps the old boot scripts until it is replaced. The
  install.sh change ships with the next release tarball.
- A boot that cannot reach a target waits the full 10 minutes (twice: bootcmd and first boot) before carrying on.
