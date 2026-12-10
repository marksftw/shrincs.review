# modules/dns

Records in the **existing** `shrincs.review` hosted zone. The zone is read with a data source in the root and is never managed here (ADR 5003).

- **`launch = false`** (first test deploy): A/AAAA aliases for every name in `site_hostnames` that is neither the apex nor `www` (default `staging.shrincs.review`) and for the artifacts name, plus a CAA record set on each of those names. **No record at the apex or `www` is created or changed**, because the apex still serves another site.
- **`launch = true`** (phase 3 cutover): additionally the apex A/AAAA alias (UPSERT over the existing apex A), a `www` CNAME to the site distribution (CloudFront redirects `www` to the apex), and at the apex a CAA record set, `_dmarc` `v=DMARC1; p=reject;` and a null MX `0 .`. The existing apex `v=spf1 -all` TXT is left as it is.
- **CAA**: `0 issue "amazon.com"`, `0 issuewild ";"` and `0 iodef "mailto:<caa_iodef_email>"`. Certificates come only from ACM.
- **Health check**: Route 53 HTTPS check on `https://<canonical>/healthz`; the alarm is in `modules/observability`.

Implements: 03 §1.5, §2.3 F steps 1–5, §2.3 G (health check, zone drift input). Threats: T-27, A-09.

Done by hand (see `docs/runbooks/cutover.md`): the rollback to the three Squarespace records (set `launch = false` first), deleting `dev.shrincs.review`, the delete-before-release rule for IPs, registrar lock and 2FA, DNSSEC (phase 6) and CT monitoring.
