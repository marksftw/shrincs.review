# modules/dns

Manages records in the **existing** `shrincs.review` hosted zone. The zone itself was created by hand, and its nameservers already point at Route 53.

- `staging.shrincs.review` and `artifacts.shrincs.review` are A/AAAA aliases to their CloudFront distributions, and `origin.shrincs.review` is an A record pointing at the API host's EIP.
- **Cutover** (`cutover_enabled = true`, phase 3) UPSERTs the apex A/AAAA alias to the production distribution and turns `www` into a CNAME to the same distribution. CloudFront then redirects `www` to the apex. Until the switch is flipped, the Squarespace records stay untouched.
- **CAA**: `amazon.com`, `letsencrypt.org` (DNS-01, TLS-ALPN-01 and HTTP-01), `issuewild ";"`, and `iodef` to the owner-chosen address. The `accounturi` lock is optional and empty by default (03 §2.3 F step 2).
- **Mail hardening**: keeps `v=spf1 -all`, adds `_dmarc` `v=DMARC1; p=reject;` and a null MX `0 .`.
- **Route 53 HTTPS health checks** on `/healthz`, covering staging always and the apex after cutover. The alarm and SNS wiring is in `modules/observability`.

Implements: 03 §1.5, §2.3 F steps 1–5, §2.3 G (health check, zone drift input). Threats: T-27, A-09.

Done by hand (see `docs/runbooks/cutover.md`):
- Rollback to the three inlined Squarespace records.
- Deleting `dev.shrincs.review` (it isn't managed here, so it can never be recreated).
- The delete-before-release rule for EIPs.
- Registrar lock and 2FA.
- DNSSEC (phase 6).
- CT monitoring.

03 T-27 lists "CAA with `accounturi`" as a mitigation, but 03 §2.3 F step 2 says to omit it unless the ACME key is backed up. This module follows §2.3 F and offers the lock as an option.
