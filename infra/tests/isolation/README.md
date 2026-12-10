# tests/isolation

These are the phase 4 exit checks (03 §5). Run them **inside a job VM**, as root on the host and again from inside the `--network none` container, so they show what an escaped job could reach. The script is `check-isolation.sh`, a skeleton that has not been run yet. It exits non-zero if any check fails.

| Check | Expectation | Spec |
|---|---|---|
| No egress | HTTPS to `api.github.com`, `1.1.1.1:443` and `example.com` times out or fails | 03 §2.3 B, T-16 |
| No DNS | Names other than the two bucket FQDNs return NXDOMAIN (DNS Firewall). In the container, resolution fails entirely | 03 §2.3 B |
| No IMDS | From the container, `169.254.169.254` is unreachable (hop limit 1, no network) | 03 §2.3 B, §3.3 |
| No creds | No AWS or GitHub credentials in the environment, home directories or files. In the container, IMDS gives no role | T-17 |
| No route to the main VPC | `10.42.0.0/16` (web host, proxy, orchestrator) is unreachable, and so are sibling job VMs | 03 §3.1, T-16 |
| Single-use upload (host) | A second `PUT` of the result key returns `412 PreconditionFailed` | 03 §2.3 B |

Other phase 4 tests: tar-bomb containment, Spot re-queue, a hung VM going to `timed_out`, and the SHA-bound `ok-to-run` check. Those need the dispatcher and are not in this skeleton.
